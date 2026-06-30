import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";
import { prisma } from "../../db/client.js";
import { env } from "../../config/env.js";
import {
  BASE_ROLE_PERMISSIONS,
  type Permission,
} from "../../config/constants.js";
import { AppError } from "../../middleware/errorHandler.js";
import type { LoginInput, RegisterInput } from "./schemas.js";

export type AuthUserProfile = {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId: string | null;
  permissions: Permission[];
};

type AuthSession = {
  token: string;
  user: AuthUserProfile;
};

async function getEffectivePermissions(
  userId: string,
  role: Role,
): Promise<Permission[]> {
  const grants = await prisma.permissionGrant.findMany({
    where: { granteeUserId: userId },
    select: { permission: true },
  });

  const granted = grants.map((g) => g.permission as Permission);
  return [...new Set([...BASE_ROLE_PERMISSIONS[role], ...granted])];
}

function signToken(user: { id: string; email: string; role: Role }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] },
  );
}

async function toAuthUserProfile(user: {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId: string | null;
}): Promise<AuthUserProfile> {
  const permissions = await getEffectivePermissions(user.id, user.role);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    teamId: user.teamId,
    permissions,
  };
}

export const authService = {
  async login(input: LoginInput): Promise<AuthSession> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }

    const passwordValid = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );
    if (!passwordValid) {
      throw new AppError(401, "Invalid credentials");
    }

    const token = signToken(user);
    const profile = await toAuthUserProfile(user);
    return { token, user: profile };
  },

  async register(input: RegisterInput): Promise<AuthSession> {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (existing) {
      throw new AppError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: Role.EMPLOYEE,
      },
    });

    const token = signToken(user);
    const profile = await toAuthUserProfile(user);
    return { token, user: profile };
  },

  async getMe(userId: string): Promise<AuthUserProfile> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError(404, "User not found");
    }

    return toAuthUserProfile(user);
  },
};
