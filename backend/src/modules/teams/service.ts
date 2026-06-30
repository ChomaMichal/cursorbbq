import type { Prisma } from "@prisma/client";
import { prisma } from "../../db/client.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { createTeamSchema, updateTeamSchema } from "./schemas.js";
import type { z } from "zod";

type CreateTeamInput = z.infer<typeof createTeamSchema>;
type UpdateTeamInput = z.infer<typeof updateTeamSchema>;

const userWithoutPassword = {
  id: true,
  name: true,
  email: true,
  role: true,
  teamId: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

async function findTeamOrThrow(id: string) {
  const team = await prisma.team.findUnique({ where: { id } });
  if (!team) {
    throw new AppError(404, "Team not found");
  }
  return team;
}

async function findManagerOrThrow(managerId: string) {
  const manager = await prisma.user.findUnique({ where: { id: managerId } });
  if (!manager) {
    throw new AppError(404, "Manager not found");
  }
  return manager;
}

export const teamsService = {
  async list() {
    const teams = await prisma.team.findMany({
      include: {
        manager: { select: userWithoutPassword },
        _count: { select: { members: true } },
      },
      orderBy: { name: "asc" },
    });

    return teams.map(({ _count, ...team }) => ({
      ...team,
      memberCount: _count.members,
    }));
  },

  async getById(id: string) {
    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        manager: { select: userWithoutPassword },
        members: { select: userWithoutPassword },
      },
    });

    if (!team) {
      throw new AppError(404, "Team not found");
    }

    return team;
  },

  async create(data: CreateTeamInput) {
    if (data.managerId) {
      await findManagerOrThrow(data.managerId);
    }

    return prisma.$transaction(async (tx) => {
      const team = await tx.team.create({
        data: {
          name: data.name,
          managerId: data.managerId,
        },
      });

      if (data.managerId) {
        await tx.user.update({
          where: { id: data.managerId },
          data: { teamId: team.id },
        });
      }

      return tx.team.findUniqueOrThrow({
        where: { id: team.id },
        include: {
          manager: { select: userWithoutPassword },
          members: { select: userWithoutPassword },
        },
      });
    });
  },

  async update(id: string, data: UpdateTeamInput) {
    const team = await findTeamOrThrow(id);

    if (data.managerId !== undefined) {
      await findManagerOrThrow(data.managerId);
    }

    return prisma.$transaction(async (tx) => {
      await tx.team.update({
        where: { id },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.managerId !== undefined && { managerId: data.managerId }),
        },
      });

      if (data.managerId !== undefined && data.managerId !== team.managerId) {
        await tx.user.update({
          where: { id: data.managerId },
          data: { teamId: id },
        });

        if (team.managerId) {
          await tx.user.updateMany({
            where: { id: team.managerId, teamId: id },
            data: { teamId: null },
          });
        }
      }

      return tx.team.findUniqueOrThrow({
        where: { id },
        include: {
          manager: { select: userWithoutPassword },
          members: { select: userWithoutPassword },
        },
      });
    });
  },

  async remove(id: string) {
    await findTeamOrThrow(id);

    await prisma.$transaction(async (tx) => {
      await tx.user.updateMany({
        where: { teamId: id },
        data: { teamId: null },
      });

      await tx.team.delete({ where: { id } });
    });
  },
};
