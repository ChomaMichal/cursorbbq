import { z } from "zod";
import { CycleStatus } from "@prisma/client";

export const createCycleSchema = z.object({
  name: z.string().min(1),
  quarter: z.number().int().min(1).max(4),
  year: z.number().int().min(2000),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  status: z.nativeEnum(CycleStatus).optional(),
});

export const updateCycleSchema = createCycleSchema.partial();

export const cycleIdParamSchema = z.object({
  id: z.string().cuid(),
});

export type CreateCycleInput = z.infer<typeof createCycleSchema>;
export type UpdateCycleInput = z.infer<typeof updateCycleSchema>;
