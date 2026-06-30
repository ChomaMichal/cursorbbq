import { useQuery } from "@tanstack/react-query";
import { fetchHealth } from "../api/health";

export function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
  });

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">OKR Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Proof of concept — scaffolding is ready for parallel development.
      </p>

      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-medium">API health</h2>
        {isLoading && <p className="mt-2 text-slate-500">Checking backend…</p>}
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
  );
}
