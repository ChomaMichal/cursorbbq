import type { ObjectiveStatus } from "../api/objectives";
import type { UserRole } from "../api/users";

export const statusBadgeClass: Record<ObjectiveStatus, string> = {
  ON_TRACK: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
  AT_RISK: "bg-amber-100 text-amber-800 ring-1 ring-amber-200",
  OFF_TRACK: "bg-rose-100 text-rose-800 ring-1 ring-rose-200",
};

export const roleBadgeClass: Record<UserRole, string> = {
  ADMIN: "bg-violet-100 text-violet-800 ring-1 ring-violet-200",
  MANAGER: "bg-sky-100 text-sky-800 ring-1 ring-sky-200",
  EMPLOYEE: "bg-teal-100 text-teal-800 ring-1 ring-teal-200",
};

export const levelBadgeClass: Record<string, string> = {
  COMPANY: "bg-indigo-100 text-indigo-800 ring-1 ring-indigo-200",
  TEAM: "bg-cyan-100 text-cyan-800 ring-1 ring-cyan-200",
  INDIVIDUAL: "bg-fuchsia-100 text-fuchsia-800 ring-1 ring-fuchsia-200",
};

export function badgeClass(extra: string) {
  return `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${extra}`;
}

export function permissionBadgeClass() {
  return badgeClass("bg-brand-50 text-brand-700 ring-1 ring-brand-200");
}

export function healthOkClass() {
  return badgeClass("bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200");
}
