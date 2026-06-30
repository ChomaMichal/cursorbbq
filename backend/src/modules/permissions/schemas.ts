import { z } from "zod";
import { ALL_PERMISSIONS } from "../../config/constants.js";

const permissionSchema = z.enum(ALL_PERMISSIONS as [string, ...string[]]);

export const grantPermissionSchema = z.object({
  granteeUserId: z.string().cuid(),
  permission: permissionSchema,
});

export const revokeGrantParamsSchema = z.object({
  granteeUserId: z.string().cuid(),
  permission: permissionSchema,
});
