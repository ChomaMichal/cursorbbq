import type { Prisma } from "@prisma/client";
import { prisma } from "../../db/client.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { CreateCheckInInput } from "./schemas.js";

const checkInSelect = {
  id: true,
  keyResultId: true,
  userId: true,
  value: true,
  progress: true,
  note: true,
  createdAt: true,
  user: {
    select: { id: true, name: true, email: true },
  },
} satisfies Prisma.CheckInSelect;

function calculateProgress(
  value: number,
  startValue: number,
  targetValue: number,
): number {
  const range = targetValue - startValue;
  if (range === 0) {
    return value >= targetValue ? 100 : 0;
  }
  const raw = ((value - startValue) / range) * 100;
  return Math.min(100, Math.max(0, raw));
}

export const checkinsService = {
  async listByKeyResult(keyResultId: string) {
    const keyResult = await prisma.keyResult.findUnique({
      where: { id: keyResultId },
      select: { id: true },
    });
    if (!keyResult) {
      throw new AppError(404, "Key result not found");
    }

    return prisma.checkIn.findMany({
      where: { keyResultId },
      select: checkInSelect,
      orderBy: { createdAt: "desc" },
    });
  },

  async create(userId: string, data: CreateCheckInInput) {
    const keyResult = await prisma.keyResult.findUnique({
      where: { id: data.keyResultId },
    });
    if (!keyResult) {
      throw new AppError(404, "Key result not found");
    }

    const progress = calculateProgress(
      data.value,
      keyResult.startValue,
      keyResult.targetValue,
    );

    return prisma.$transaction(async (tx) => {
      await tx.keyResult.update({
        where: { id: data.keyResultId },
        data: {
          currentValue: data.value,
          progress,
        },
      });

      return tx.checkIn.create({
        data: {
          keyResultId: data.keyResultId,
          userId,
          value: data.value,
          progress,
          note: data.note,
        },
        select: checkInSelect,
      });
    });
  },
};
