import type { Role } from "@prisma/client";

export const PERMISSIONS = {
  OKR_CREATE: "okr:create",
  OKR_UPDATE_OWN: "okr:update:own",
  OKR_UPDATE_TEAM: "okr:update:team",
  OKR_READ_ALL: "okr:read:all",
  CYCLE_MANAGE: "cycle:manage",
  USER_MANAGE: "user:manage",
  TEAM_MANAGE: "team:manage",
  PERMISSION_GRANT: "permission:grant",
  CHECKIN_CREATE: "checkin:create",
  COMMENT_CREATE: "comment:create",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/** Permissions a manager may grant to employees (subset of admin grants). */
export const MANAGER_GRANTABLE_PERMISSIONS: Permission[] = [
  PERMISSIONS.OKR_UPDATE_TEAM,
  PERMISSIONS.CHECKIN_CREATE,
  PERMISSIONS.COMMENT_CREATE,
];

export const BASE_ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  ADMIN: [...ALL_PERMISSIONS],
  MANAGER: [
    PERMISSIONS.OKR_CREATE,
    PERMISSIONS.OKR_UPDATE_OWN,
    PERMISSIONS.OKR_UPDATE_TEAM,
    PERMISSIONS.CHECKIN_CREATE,
    PERMISSIONS.COMMENT_CREATE,
    PERMISSIONS.PERMISSION_GRANT,
  ],
  EMPLOYEE: [
    PERMISSIONS.OKR_CREATE,
    PERMISSIONS.OKR_UPDATE_OWN,
    PERMISSIONS.CHECKIN_CREATE,
    PERMISSIONS.COMMENT_CREATE,
  ],
};

export const API_PREFIX = "/api";
