import bcrypt from "bcrypt";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../db/client.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { CreateUserInput, UpdateUserInput } from "./schemas.js";

const BCRYPT_ROUNDS = 10;

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  teamId: true,
  createdAt: true,
  updatedAt: true,
  team: {
    select: { name: true },
  },
} satisfies Prisma.UserSelect;

async function ensureUniqueEmail(email: string, excludeId?: string): Promise<void> {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== excludeId) {
    throw new AppError(409, "Email already in use");
  }
}

export const usersService = {
  async list() {
    return prisma.user.findMany({
      select: userSelect,
      orderBy: { name: "asc" },
    });
  },

  async getById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
    if (!user) {
      throw new AppError(404, "User not found");
    }
    return user;
  },

  async create(data: CreateUserInput) {
    await ensureUniqueEmail(data.email);

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: data.role,
        teamId: data.teamId,
      },
      select: userSelect,
    });
  },

  async update(id: string, data: UpdateUserInput) {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "User not found");
    }

    if (data.email) {
      await ensureUniqueEmail(data.email, id);
    }

    const updateData: Prisma.UserUpdateInput = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.teamId !== undefined) {
      updateData.team = { connect: { id: data.teamId } };
    }
    if (data.password) {
      updateData.passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
    }

    return prisma.user.update({
      where: { id },
      data: updateData,
      select: userSelect,
    });
  },

  async remove(id: string) {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, "User not found");
    }

    await prisma.user.delete({ where: { id } });
  },
};
