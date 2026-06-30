import { z } from "zod";

export const createKeyResultSchema = z.object({
  objectiveId: z.string().cuid(),
  title: z.string().min(1),
  startValue: z.number().default(0),
  targetValue: z.number(),
  currentValue: z.number().default(0),
});

export const updateKeyResultSchema = z.object({
  title: z.string().min(1).optional(),
  startValue: z.number().optional(),
  targetValue: z.number().optional(),
  currentValue: z.number().optional(),
});

export const keyResultIdParamSchema = z.object({
  id: z.string().cuid(),
});

export const listKeyResultsQuerySchema = z.object({
  objectiveId: z.string().cuid(),
});

export type CreateKeyResultInput = z.infer<typeof createKeyResultSchema>;
export type UpdateKeyResultInput = z.infer<typeof updateKeyResultSchema>;
