import type { Permission } from "../config/constants.js";
import { ALL_PERMISSIONS, BASE_ROLE_PERMISSIONS } from "../config/constants.js";
import { prisma } from "../db/client.js";

function isPermission(value: string): value is Permission {
  return (ALL_PERMISSIONS as readonly string[]).includes(value);
}

/** Base role permissions unioned with dynamic grants from the database. */
export async function getEffectivePermissions(userId: string): Promise<Permission[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user) {
    return [];
  }

  const basePerms = BASE_ROLE_PERMISSIONS[user.role];
  const grants = await prisma.permissionGrant.findMany({
    where: { granteeUserId: userId },
    select: { permission: true },
  });

  const grantedPerms = grants
    .map((grant) => grant.permission)
    .filter(isPermission);

  return [...new Set([...basePerms, ...grantedPerms])];
}
