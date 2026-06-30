import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCycles } from "../api/cycles";
import {
  createObjective,
  fetchObjectives,
  type CreateObjectiveInput,
  type ObjectiveLevel,
  type ObjectiveStatus,
} from "../api/objectives";
import { fetchTeams } from "../api/teams";
import { fetchUsers } from "../api/users";
import { StatusBadge } from "../components/Badges";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../lib/apiError";
import { badgeClass, levelBadgeClass } from "../lib/badges";

const LEVELS: ObjectiveLevel[] = ["COMPANY", "TEAM", "INDIVIDUAL"];
const STATUSES: ObjectiveStatus[] = ["ON_TRACK", "AT_RISK", "OFF_TRACK"];

export function ObjectivesPage() {
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateObjectiveInput>({
    title: "",
    description: "",
    level: "INDIVIDUAL",
    ownerUserId: user?.id ?? "",
    teamId: null,
    cycleId: "",
    status: "ON_TRACK",
  });

  const { data: objectives, isLoading, isError, error } = useQuery({
    queryKey: ["objectives"],
    queryFn: fetchObjectives,
  });

  const { data: cycles } = useQuery({
    queryKey: ["cycles"],
    queryFn: fetchCycles,
  });

  const { data: teams } = useQuery({
    queryKey: ["teams"],
    queryFn: fetchTeams,
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
    enabled: hasPermission("user:manage"),
  });

  const createMutation = useMutation({
    mutationFn: createObjective,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["objectives"] });
      setShowForm(false);
      setForm({
        title: "",
        description: "",
        level: "INDIVIDUAL",
        ownerUserId: user?.id ?? "",
        teamId: null,
        cycleId: cycles?.[0]?.id ?? "",
        status: "ON_TRACK",
      });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload: CreateObjectiveInput = {
      ...form,
      description: form.description || undefined,
      teamId: form.level === "TEAM" ? form.teamId : null,
    };
    createMutation.mutate(payload);
  }

  const canCreate = hasPermission("okr:create");

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">OKRs</h1>
          <p className="page-subtitle">
            Objectives and key results for your organization.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setShowForm((v) => !v);
              if (!form.cycleId && cycles?.[0]) {
                setForm((f) => ({ ...f, cycleId: cycles[0].id }));
              }
              if (!form.ownerUserId && user) {
                setForm((f) => ({ ...f, ownerUserId: user.id }));
              }
            }}
            className="btn-primary"
          >
            {showForm ? "Cancel" : "New objective"}
          </button>
        )}
      </div>

      {showForm && canCreate && (
        <form
          onSubmit={handleSubmit}
          className="card-accent"
        >
          <h2 className="text-lg font-medium">Create objective</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="field-label">Title</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="field-label">Description</span>
              <textarea
                value={form.description ?? ""}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                rows={2}
                className="input-field"
              />
            </label>
            <label className="block text-sm">
              <span className="field-label">Cycle</span>
              <select
                required
                value={form.cycleId}
                onChange={(e) =>
                  setForm({ ...form, cycleId: e.target.value })
                }
                className="input-field"
              >
                <option value="">Select cycle</option>
                {cycles?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="field-label">Level</span>
              <select
                value={form.level}
                onChange={(e) =>
                  setForm({
                    ...form,
                    level: e.target.value as ObjectiveLevel,
                    teamId: e.target.value === "TEAM" ? form.teamId : null,
                  })
                }
                className="input-field"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            {form.level === "TEAM" && (
              <label className="block text-sm sm:col-span-2">
                <span className="field-label">Team</span>
                <select
                  required
                  value={form.teamId ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, teamId: e.target.value })
                  }
                  className="input-field"
                >
                  <option value="">Select team</option>
                  {teams?.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {hasPermission("user:manage") && users ? (
              <label className="block text-sm sm:col-span-2">
                <span className="field-label">Owner</span>
                <select
                  required
                  value={form.ownerUserId}
                  onChange={(e) =>
                    setForm({ ...form, ownerUserId: e.target.value })
                  }
                  className="input-field"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <input type="hidden" value={form.ownerUserId} readOnly />
            )}
            <label className="block text-sm">
              <span className="field-label">Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as ObjectiveStatus,
                  })
                }
                className="input-field"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {createMutation.isError && (
            <p className="text-error">
              {getApiErrorMessage(
                createMutation.error,
                "Failed to create objective",
              )}
            </p>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {createMutation.isPending ? "Creating…" : "Create objective"}
          </button>
        </form>
      )}

      <section className="mt-8 space-y-3">
        {isLoading && <p className="text-slate-500">Loading OKRs…</p>}
        {isError && (
          <p className="text-red-600">
            {getApiErrorMessage(error, "Failed to load OKRs")}
          </p>
        )}
        {objectives?.length === 0 && (
          <p className="text-slate-500">
            No objectives yet.{" "}
            {canCreate && "Create your first one above."}
          </p>
        )}
        {objectives?.map((obj) => (
          <Link
            key={obj.id}
            to={`/okrs/${obj.id}`}
            className="link-card"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-medium">{obj.title}</h3>
                {obj.description && (
                  <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                    {obj.description}
                  </p>
                )}
                <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{obj.cycle.name}</span>
                  <span className={badgeClass(levelBadgeClass[obj.level] ?? "")}>
                    {obj.level}
                  </span>
                  <span>{obj.owner.name}</span>
                  {obj.team ? <span>{obj.team.name}</span> : null}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <StatusBadge status={obj.status} />
                <span className="text-xs text-slate-500">
                  {obj.keyResultsCount} key result
                  {obj.keyResultsCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
