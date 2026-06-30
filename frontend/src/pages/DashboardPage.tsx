import { useQuery } from "@tanstack/react-query";
import { fetchHealth } from "../api/health";
import { useAuth } from "../context/AuthContext";

export function DashboardPage() {
  const { user } = useAuth();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
  });

  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Welcome back{user ? `, ${user.name}` : ""}.
      </p>

      <nav className="mt-6 flex gap-3">
        <span className="rounded-md border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500">
          OKRs (coming soon)
        </span>
        {user?.role === "ADMIN" && (
          <span className="rounded-md border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500">
            Admin (coming soon)
          </span>
        )}
      </nav>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium">Your account</h2>
          {user ? (
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="font-medium text-slate-500">Role</dt>
                <dd className="mt-0.5">{user.role}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Email</dt>
                <dd className="mt-0.5">{user.email}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Permissions</dt>
                <dd className="mt-1">
                  {user.permissions.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {user.permissions.map((permission) => (
                        <li
                          key={permission}
                          className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                        >
                          {permission}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-slate-500">None assigned</span>
                  )}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No user loaded.</p>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium">API health</h2>
          {isLoading && (
            <p className="mt-2 text-slate-500">Checking backend…</p>
          )}
          {isError && (
            <p className="mt-2 text-red-600">
              Backend unreachable: {(error as Error).message}
            </p>
          )}
          {data && (
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex gap-2">
                <dt className="font-medium text-slate-500">Status</dt>
                <dd>{data.status}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-slate-500">Database</dt>
                <dd>{data.database}</dd>
              </div>
            </dl>
          )}
        </section>
      </div>
    </div>
  );
}
