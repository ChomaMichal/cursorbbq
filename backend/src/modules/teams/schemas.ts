import { z } from "zod";

export const createTeamSchema = z.object({
  name: z.string().min(1),
  managerId: z.string().cuid().optional(),
});

export const updateTeamSchema = createTeamSchema.partial();

export const teamIdParamSchema = z.object({
  id: z.string().cuid(),
});
