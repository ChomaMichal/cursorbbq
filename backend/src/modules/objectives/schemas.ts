import { z } from "zod";
import { ObjectiveLevel, ObjectiveStatus } from "@prisma/client";

export const objectiveIdParamSchema = z.object({
  id: z.string().cuid(),
});

const objectiveFieldsSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  level: z.nativeEnum(ObjectiveLevel),
  ownerUserId: z.string().cuid(),
  teamId: z.string().cuid().optional().nullable(),
  cycleId: z.string().cuid(),
  status: z.nativeEnum(ObjectiveStatus).optional(),
});

export const updateObjectiveSchema = objectiveFieldsSchema
  .omit({ ownerUserId: true })
  .partial();

export const createObjectiveSchema = objectiveFieldsSchema.superRefine((data, ctx) => {
    if (data.level === ObjectiveLevel.TEAM && !data.teamId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "teamId is required for TEAM objectives",
        path: ["teamId"],
      });
    }
    if (data.level === ObjectiveLevel.COMPANY && data.teamId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "teamId must not be set for COMPANY objectives",
        path: ["teamId"],
      });
    }
  });

export type CreateObjectiveInput = z.infer<typeof createObjectiveSchema>;
export type UpdateObjectiveInput = z.infer<typeof updateObjectiveSchema>;
