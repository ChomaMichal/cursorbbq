import { Prisma } from "@prisma/client";
import { prisma } from "../../db/client.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { CreateCycleInput, UpdateCycleInput } from "./schemas.js";

function assertEndDateAfterStartDate(startDate: Date, endDate: Date): void {
  if (endDate <= startDate) {
    throw new AppError(400, "endDate must be after startDate");
  }
}

function handleUniqueQuarterYear(error: unknown): void {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    throw new AppError(409, "A cycle already exists for this quarter and year");
  }
}

export const cyclesService = {
  async list() {
    return prisma.cycle.findMany({
      orderBy: [{ year: "desc" }, { quarter: "desc" }],
    });
  },

  async getById(id: string) {
    const cycle = await prisma.cycle.findUnique({ where: { id } });
    if (!cycle) {
      throw new AppError(404, "Cycle not found");
    }
    return cycle;
  },

  async create(data: CreateCycleInput) {
    assertEndDateAfterStartDate(data.startDate, data.endDate);

    try {
      return await prisma.cycle.create({ data });
    } catch (error) {
      handleUniqueQuarterYear(error);
      throw error;
    }
  },

  async update(id: string, data: UpdateCycleInput) {
    const existing = await prisma.cycle.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "Cycle not found");
    }

    const startDate = data.startDate ?? existing.startDate;
    const endDate = data.endDate ?? existing.endDate;
    assertEndDateAfterStartDate(startDate, endDate);

    try {
      return await prisma.cycle.update({ where: { id }, data });
    } catch (error) {
      handleUniqueQuarterYear(error);
      throw error;
    }
  },

  async remove(id: string) {
    try {
      await prisma.cycle.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new AppError(404, "Cycle not found");
      }
      throw error;
    }
  },
};
