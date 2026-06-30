import type { Role } from "@prisma/client";
import { prisma } from "../../db/client.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { createCommentSchema } from "./schemas.js";
import type { z } from "zod";

const commentSelect = {
  id: true,
  objectiveId: true,
  userId: true,
  body: true,
  createdAt: true,
  user: { select: { name: true } },
} as const;

type CreateCommentInput = z.infer<typeof createCommentSchema>;

export const commentsService = {
  async listByObjective(objectiveId: string) {
    const objective = await prisma.objective.findUnique({
      where: { id: objectiveId },
      select: { id: true },
    });

    if (!objective) {
      throw new AppError(404, "Objective not found");
    }

    return prisma.comment.findMany({
      where: { objectiveId },
      select: commentSelect,
      orderBy: { createdAt: "asc" },
    });
  },

  async create(userId: string, data: CreateCommentInput) {
    const objective = await prisma.objective.findUnique({
      where: { id: data.objectiveId },
      select: { id: true },
    });

    if (!objective) {
      throw new AppError(404, "Objective not found");
    }

    return prisma.comment.create({
      data: {
        objectiveId: data.objectiveId,
        userId,
        body: data.body,
      },
      select: commentSelect,
    });
  },

  async remove(actorId: string, actorRole: Role, commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true },
    });

    if (!comment) {
      throw new AppError(404, "Comment not found");
    }

    if (actorRole !== "ADMIN" && comment.userId !== actorId) {
      throw new AppError(403, "You can only delete your own comments");
    }

    await prisma.comment.delete({ where: { id: commentId } });
  },
};
