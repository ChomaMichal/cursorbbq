import { z } from "zod";

export const createCheckInSchema = z.object({
  keyResultId: z.string().cuid(),
  value: z.number(),
  note: z.string().optional(),
});

export const listCheckInsQuerySchema = z.object({
  keyResultId: z.string().cuid(),
});

export type CreateCheckInInput = z.infer<typeof createCheckInSchema>;
