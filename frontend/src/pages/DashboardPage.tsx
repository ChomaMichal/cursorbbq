import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchHealth } from "../api/health";
import { RoleBadge } from "../components/Badges";
import { useAuth } from "../context/AuthContext";
import { healthOkClass, permissionBadgeClass } from "../lib/badges";

export function DashboardPage() {
  const { user, hasPermission } = useAuth();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
  });

  return (
    <div className="page-container">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">
        Welcome back{user ? `, ${user.name}` : ""}.
      </p>

      <nav className="mt-6 flex flex-wrap gap-3">
        <Link to="/okrs" className="link-action">
          View OKRs
        </Link>
        {user && hasPermission("user:manage") && (
          <Link to="/admin/users" className="link-action">
            Manage users
          </Link>
        )}
      </nav>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="card border-l-4 border-l-brand-500">
          <h2 className="text-lg font-medium text-brand-900">Your account</h2>
          {user ? (
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="font-medium text-slate-500">Role</dt>
                <dd className="mt-1">
                  <RoleBadge role={user.role} />
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Email</dt>
                <dd className="mt-0.5 text-slate-800">{user.email}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Permissions</dt>
                <dd className="mt-1">
                  {user.permissions.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {user.permissions.map((permission) => (
                        <li key={permission} className={permissionBadgeClass()}>
                          {permission}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-muted">None assigned</span>
                  )}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-2 text-muted">No user loaded.</p>
          )}
        </section>

        <section className="card border-l-4 border-l-accent-500">
          <h2 className="text-lg font-medium text-brand-900">API health</h2>
          {isLoading && <p className="mt-2 text-muted">Checking backend…</p>}
          {isError && (
            <p className="mt-2 text-error">
              Backend unreachable: {(error as Error).message}
            </p>
          )}
          {data && (
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex items-center gap-2">
                <dt className="font-medium text-slate-500">Status</dt>
                <dd>
                  <span className={healthOkClass()}>{data.status}</span>
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="font-medium text-slate-500">Database</dt>
                <dd>
                  <span className={healthOkClass()}>{data.database}</span>
                </dd>
              </div>
            </dl>
          )}
        </section>
      </div>
    </div>
  );
}
