import { badgeClass, roleBadgeClass, statusBadgeClass } from "../lib/badges";
import type { ObjectiveStatus } from "../api/objectives";
import type { UserRole } from "../api/users";

export function StatusBadge({ status }: { status: ObjectiveStatus }) {
  return (
    <span className={badgeClass(statusBadgeClass[status])}>
      {status.replace("_", " ")}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole | string }) {
  const key = role as UserRole;
  const cls = roleBadgeClass[key] ?? "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
  return <span className={badgeClass(cls)}>{role}</span>;
}
