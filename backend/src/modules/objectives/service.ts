import {
  ObjectiveLevel,
  type Objective,
  type Prisma,
  Role,
} from "@prisma/client";
import { PERMISSIONS } from "../../config/constants.js";
import { prisma } from "../../db/client.js";
import { getEffectivePermissions } from "../../lib/permissions.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { CreateObjectiveInput, UpdateObjectiveInput } from "./schemas.js";

const objectiveInclude = {
  owner: { select: { id: true, name: true, email: true } },
  team: { select: { id: true, name: true } },
  cycle: { select: { id: true, name: true, quarter: true, year: true } },
  _count: { select: { keyResults: true } },
} satisfies Prisma.ObjectiveInclude;

type ObjectiveWithRelations = Prisma.ObjectiveGetPayload<{
  include: typeof objectiveInclude;
}>;

type UserContext = {
  teamId: string | null;
  managedTeamId: string | null;
};

function formatObjective(objective: ObjectiveWithRelations) {
  const { _count, ...rest } = objective;
  return { ...rest, keyResultsCount: _count.keyResults };
}

async function getUserContext(userId: string): Promise<UserContext> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      teamId: true,
      managedTeam: { select: { id: true } },
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return {
    teamId: user.teamId,
    managedTeamId: user.managedTeam?.id ?? null,
  };
}

function getRelevantTeamIds(context: UserContext): string[] {
  const ids = new Set<string>();
  if (context.teamId) {
    ids.add(context.teamId);
  }
  if (context.managedTeamId) {
    ids.add(context.managedTeamId);
  }
  return [...ids];
}

async function buildListFilter(
  userId: string,
  role: Role,
): Promise<Prisma.ObjectiveWhereInput> {
  const perms = await getEffectivePermissions(userId);
  if (perms.includes(PERMISSIONS.OKR_READ_ALL)) {
    return {};
  }

  const context = await getUserContext(userId);
  const teamIds = getRelevantTeamIds(context);

  if (role === Role.MANAGER || perms.includes(PERMISSIONS.OKR_UPDATE_TEAM)) {
    const or: Prisma.ObjectiveWhereInput[] = [{ level: ObjectiveLevel.COMPANY }];
    if (teamIds.length > 0) {
      or.push({ teamId: { in: teamIds } });
    }
    return { OR: or };
  }

  const or: Prisma.ObjectiveWhereInput[] = [{ ownerUserId: userId }];
  if (context.teamId) {
    or.push({ teamId: context.teamId });
  }
  return { OR: or };
}

async function canReadObjective(
  userId: string,
  role: Role,
  objective: Pick<Objective, "ownerUserId" | "teamId" | "level">,
): Promise<boolean> {
  const perms = await getEffectivePermissions(userId);
  if (perms.includes(PERMISSIONS.OKR_READ_ALL)) {
    return true;
  }

  if (objective.ownerUserId === userId) {
    return true;
  }

  const context = await getUserContext(userId);

  if (objective.level === ObjectiveLevel.COMPANY) {
    return role === Role.MANAGER || perms.includes(PERMISSIONS.OKR_UPDATE_TEAM);
  }

  if (objective.teamId && context.teamId === objective.teamId) {
    return true;
  }

  if (
    objective.teamId &&
    context.managedTeamId === objective.teamId &&
    (role === Role.MANAGER || perms.includes(PERMISSIONS.OKR_UPDATE_TEAM))
  ) {
    return true;
  }

  return false;
}

async function canModifyObjective(
  userId: string,
  objective: Pick<Objective, "ownerUserId" | "teamId">,
): Promise<boolean> {
  const perms = await getEffectivePermissions(userId);
  if (perms.includes(PERMISSIONS.OKR_READ_ALL)) {
    return true;
  }

  if (
    objective.ownerUserId === userId &&
    perms.includes(PERMISSIONS.OKR_UPDATE_OWN)
  ) {
    return true;
  }

  if (!objective.teamId || !perms.includes(PERMISSIONS.OKR_UPDATE_TEAM)) {
    return false;
  }

  const context = await getUserContext(userId);
  return getRelevantTeamIds(context).includes(objective.teamId);
}

async function validateReferences(input: {
  ownerUserId: string;
  teamId?: string | null;
  cycleId: string;
  level: ObjectiveLevel;
}): Promise<void> {
  const [owner, cycle, team] = await Promise.all([
    prisma.user.findUnique({ where: { id: input.ownerUserId }, select: { id: true } }),
    prisma.cycle.findUnique({ where: { id: input.cycleId }, select: { id: true } }),
    input.teamId
      ? prisma.team.findUnique({ where: { id: input.teamId }, select: { id: true } })
      : Promise.resolve({ id: input.teamId }),
  ]);

  if (!owner) {
    throw new AppError(400, "Owner user not found");
  }
  if (!cycle) {
    throw new AppError(400, "Cycle not found");
  }
  if (input.teamId && !team) {
    throw new AppError(400, "Team not found");
  }
}

export const objectivesService = {
  async list(userId: string, role: Role) {
    const where = await buildListFilter(userId, role);
    const objectives = await prisma.objective.findMany({
      where,
      include: objectiveInclude,
      orderBy: [{ cycle: { year: "desc" } }, { cycle: { quarter: "desc" } }, { title: "asc" }],
    });

    return objectives.map(formatObjective);
  },

  async getById(id: string, userId: string, role: Role) {
    const objective = await prisma.objective.findUnique({
      where: { id },
      include: objectiveInclude,
    });

    if (!objective) {
      throw new AppError(404, "Objective not found");
    }

    if (!(await canReadObjective(userId, role, objective))) {
      throw new AppError(403, "Forbidden");
    }

    return formatObjective(objective);
  },

  async create(data: CreateObjectiveInput, userId: string) {
    const perms = await getEffectivePermissions(userId);

    if (!perms.includes(PERMISSIONS.OKR_READ_ALL) && data.ownerUserId !== userId) {
      if (
        !perms.includes(PERMISSIONS.OKR_UPDATE_TEAM) ||
        data.level !== ObjectiveLevel.TEAM ||
        !data.teamId
      ) {
        throw new AppError(403, "Forbidden");
      }

      const context = await getUserContext(userId);
      if (!getRelevantTeamIds(context).includes(data.teamId)) {
        throw new AppError(403, "Forbidden");
      }
    }

    await validateReferences(data);

    const objective = await prisma.objective.create({
      data: {
        title: data.title,
        description: data.description,
        level: data.level,
        ownerUserId: data.ownerUserId,
        teamId: data.level === ObjectiveLevel.COMPANY ? null : (data.teamId ?? null),
        cycleId: data.cycleId,
        status: data.status,
      },
      include: objectiveInclude,
    });

    return formatObjective(objective);
  },

  async update(id: string, data: UpdateObjectiveInput, userId: string) {
    const existing = await prisma.objective.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "Objective not found");
    }

    if (!(await canModifyObjective(userId, existing))) {
      throw new AppError(403, "Forbidden");
    }

    const level = data.level ?? existing.level;
    const teamId =
      data.teamId !== undefined
        ? data.teamId
        : data.level !== undefined && data.level === ObjectiveLevel.COMPANY
          ? null
          : existing.teamId;

    if (level === ObjectiveLevel.TEAM && !teamId) {
      throw new AppError(400, "teamId is required for TEAM objectives");
    }
    if (level === ObjectiveLevel.COMPANY && teamId) {
      throw new AppError(400, "teamId must not be set for COMPANY objectives");
    }

    await validateReferences({
      ownerUserId: existing.ownerUserId,
      teamId,
      cycleId: data.cycleId ?? existing.cycleId,
      level,
    });

    const objective = await prisma.objective.update({
      where: { id },
      data: {
        ...data,
        teamId: level === ObjectiveLevel.COMPANY ? null : teamId,
      },
      include: objectiveInclude,
    });

    return formatObjective(objective);
  },

  async remove(id: string, userId: string) {
    const existing = await prisma.objective.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "Objective not found");
    }

    if (!(await canModifyObjective(userId, existing))) {
      throw new AppError(403, "Forbidden");
    }

    await prisma.objective.delete({ where: { id } });
  },
};
