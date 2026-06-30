import type { Role } from "@prisma/client";
import {
  ALL_PERMISSIONS,
  MANAGER_GRANTABLE_PERMISSIONS,
  type Permission,
} from "../../config/constants.js";
import { prisma } from "../../db/client.js";
import { AppError } from "../../middleware/errorHandler.js";

const grantSelect = {
  id: true,
  granteeUserId: true,
  permission: true,
  grantedByUserId: true,
  createdAt: true,
  grantee: { select: { id: true, name: true, email: true, role: true } },
  grantedBy: { select: { id: true, name: true, email: true, role: true } },
} as const;

async function assertManagerCanManageGrantee(
  managerId: string,
  granteeUserId: string,
): Promise<void> {
  const grantee = await prisma.user.findFirst({
    where: {
      id: granteeUserId,
      team: { managerId },
    },
    select: { id: true },
  });

  if (!grantee) {
    throw new AppError(403, "You can only manage permissions for your team members");
  }
}

export const permissionsService = {
  async list(actorId: string, actorRole: Role) {
    if (actorRole === "ADMIN") {
      return prisma.permissionGrant.findMany({
        select: grantSelect,
        orderBy: { createdAt: "desc" },
      });
    }

    if (actorRole === "MANAGER") {
      return prisma.permissionGrant.findMany({
        where: {
          grantedByUserId: actorId,
          grantee: { team: { managerId: actorId } },
        },
        select: grantSelect,
        orderBy: { createdAt: "desc" },
      });
    }

    return [];
  },

  async grant(
    actorId: string,
    actorRole: Role,
    data: { granteeUserId: string; permission: Permission },
  ) {
    const { granteeUserId, permission } = data;

    if (!(ALL_PERMISSIONS as readonly string[]).includes(permission)) {
      throw new AppError(400, "Invalid permission");
    }

    const grantee = await prisma.user.findUnique({
      where: { id: granteeUserId },
      select: { id: true },
    });

    if (!grantee) {
      throw new AppError(404, "User not found");
    }

    if (actorRole === "MANAGER") {
      if (!MANAGER_GRANTABLE_PERMISSIONS.includes(permission)) {
        throw new AppError(403, "Managers cannot grant this permission");
      }
      await assertManagerCanManageGrantee(actorId, granteeUserId);
    } else if (actorRole !== "ADMIN") {
      throw new AppError(403, "Insufficient permissions");
    }

    return prisma.permissionGrant.upsert({
      where: {
        granteeUserId_permission: {
          granteeUserId,
          permission,
        },
      },
      create: {
        granteeUserId,
        permission,
        grantedByUserId: actorId,
      },
      update: {
        grantedByUserId: actorId,
      },
      select: grantSelect,
    });
  },

  async revoke(
    actorId: string,
    actorRole: Role,
    granteeUserId: string,
    permission: Permission,
  ) {
    const grant = await prisma.permissionGrant.findUnique({
      where: {
        granteeUserId_permission: {
          granteeUserId,
          permission,
        },
      },
      select: {
        id: true,
        grantedByUserId: true,
        grantee: { select: { team: { select: { managerId: true } } } },
      },
    });

    if (!grant) {
      throw new AppError(404, "Permission grant not found");
    }

    if (actorRole === "ADMIN") {
      await prisma.permissionGrant.delete({ where: { id: grant.id } });
      return;
    }

    if (actorRole === "MANAGER") {
      const isOwnGrantToTeamMember =
        grant.grantedByUserId === actorId &&
        grant.grantee.team?.managerId === actorId;

      if (!isOwnGrantToTeamMember) {
        throw new AppError(403, "You can only revoke grants you gave to your team members");
      }

      await prisma.permissionGrant.delete({ where: { id: grant.id } });
      return;
    }

    throw new AppError(403, "Insufficient permissions");
  },
};
