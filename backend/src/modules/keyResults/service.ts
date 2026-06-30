import { ObjectiveLevel, Role } from "@prisma/client";
import { PERMISSIONS } from "../../config/constants.js";
import { prisma } from "../../db/client.js";
import { getEffectivePermissions } from "../../lib/permissions.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { CreateKeyResultInput, UpdateKeyResultInput } from "./schemas.js";

function computeProgress(
  startValue: number,
  targetValue: number,
  currentValue: number,
): number {
  if (targetValue === startValue) return currentValue >= targetValue ? 100 : 0;
  const raw =
    ((currentValue - startValue) / (targetValue - startValue)) * 100;
  return Math.min(100, Math.max(0, raw));
}

async function getUserTeamId(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { teamId: true },
  });
  return user?.teamId ?? null;
}

async function getObjectiveOrThrow(objectiveId: string) {
  const objective = await prisma.objective.findUnique({
    where: { id: objectiveId },
  });
  if (!objective) throw new AppError(404, "Objective not found");
  return objective;
}

async function canAccessObjective(
  userId: string,
  _role: Role,
  objective: {
    ownerUserId: string;
    teamId: string | null;
    level: ObjectiveLevel;
  },
): Promise<boolean> {
  const perms = await getEffectivePermissions(userId);
  if (perms.includes(PERMISSIONS.OKR_READ_ALL)) return true;
  if (objective.ownerUserId === userId) return true;
  if (objective.level === ObjectiveLevel.TEAM && objective.teamId) {
    const teamId = await getUserTeamId(userId);
    return teamId === objective.teamId;
  }
  if (objective.level === ObjectiveLevel.COMPANY) return true;
  return false;
}

async function canModifyObjective(
  userId: string,
  _role: Role,
  objective: { ownerUserId: string; teamId: string | null },
): Promise<boolean> {
  const perms = await getEffectivePermissions(userId);
  if (perms.includes(PERMISSIONS.OKR_READ_ALL)) return true;
  if (
    objective.ownerUserId === userId &&
    perms.includes(PERMISSIONS.OKR_UPDATE_OWN)
  ) {
    return true;
  }
  if (objective.teamId) {
    const teamId = await getUserTeamId(userId);
    if (
      teamId === objective.teamId &&
      perms.includes(PERMISSIONS.OKR_UPDATE_TEAM)
    ) {
      return true;
    }
  }
  return false;
}

async function assertObjectiveRead(
  objectiveId: string,
  userId: string,
  role: Role,
): Promise<void> {
  const objective = await getObjectiveOrThrow(objectiveId);
  if (!(await canAccessObjective(userId, role, objective))) {
    throw new AppError(403, "Insufficient permissions");
  }
}

async function assertObjectiveWrite(
  objectiveId: string,
  userId: string,
  role: Role,
): Promise<void> {
  const objective = await getObjectiveOrThrow(objectiveId);
  if (!(await canModifyObjective(userId, role, objective))) {
    throw new AppError(403, "Insufficient permissions");
  }
}

export const keyResultsService = {
  async list(objectiveId: string, userId: string, role: Role) {
    await assertObjectiveRead(objectiveId, userId, role);
    return prisma.keyResult.findMany({
      where: { objectiveId },
      orderBy: { createdAt: "asc" },
    });
  },

  async getById(id: string, userId: string, role: Role) {
    const keyResult = await prisma.keyResult.findUnique({ where: { id } });
    if (!keyResult) throw new AppError(404, "Key result not found");
    await assertObjectiveRead(keyResult.objectiveId, userId, role);
    return keyResult;
  },

  async create(data: CreateKeyResultInput, userId: string, role: Role) {
    await assertObjectiveWrite(data.objectiveId, userId, role);
    const progress = computeProgress(
      data.startValue,
      data.targetValue,
      data.currentValue,
    );
    return prisma.keyResult.create({
      data: { ...data, progress },
    });
  },

  async update(
    id: string,
    data: UpdateKeyResultInput,
    userId: string,
    role: Role,
  ) {
    const existing = await prisma.keyResult.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Key result not found");
    await assertObjectiveWrite(existing.objectiveId, userId, role);

    const startValue = data.startValue ?? existing.startValue;
    const targetValue = data.targetValue ?? existing.targetValue;
    const currentValue = data.currentValue ?? existing.currentValue;
    const progress = computeProgress(startValue, targetValue, currentValue);

    return prisma.keyResult.update({
      where: { id },
      data: { ...data, progress },
    });
  },

  async remove(id: string, userId: string, role: Role) {
    const existing = await prisma.keyResult.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Key result not found");
    await assertObjectiveWrite(existing.objectiveId, userId, role);
    await prisma.keyResult.delete({ where: { id } });
  },
};
