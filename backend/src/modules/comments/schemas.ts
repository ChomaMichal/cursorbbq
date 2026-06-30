import { z } from "zod";

export const listCommentsQuerySchema = z.object({
  objectiveId: z.string().cuid(),
});

export const createCommentSchema = z.object({
  objectiveId: z.string().cuid(),
  body: z.string().min(1),
});

export const commentIdParamSchema = z.object({
  id: z.string().cuid(),
});
