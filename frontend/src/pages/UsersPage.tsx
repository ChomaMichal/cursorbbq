import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { createUser, fetchUsers, type CreateUserInput, type UserRole } from "../api/users";
import { fetchTeams } from "../api/teams";
import { RoleBadge } from "../components/Badges";
import { getApiErrorMessage } from "../lib/apiError";

const ROLES: UserRole[] = ["ADMIN", "MANAGER", "EMPLOYEE"];

export function UsersPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateUserInput>({
    name: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    teamId: undefined,
  });

  const { data: users, isLoading, isError, error } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const { data: teams } = useQuery({
    queryKey: ["teams"],
    queryFn: fetchTeams,
  });

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setShowForm(false);
      setForm({
        name: "",
        email: "",
        password: "",
        role: "EMPLOYEE",
        teamId: undefined,
      });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload: CreateUserInput = { ...form };
    if (!payload.teamId) delete payload.teamId;
    createMutation.mutate(payload);
  }

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">
            Create and manage user accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary"
        >
          {showForm ? "Cancel" : "New user"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="card-accent"
        >
          <h2 className="text-lg font-medium">Create user</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="field-label">Name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </label>
            <label className="block text-sm">
              <span className="field-label">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </label>
            <label className="block text-sm">
              <span className="field-label">Password</span>
              <input
                required
                type="password"
                minLength={8}
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="input-field"
              />
            </label>
            <label className="block text-sm">
              <span className="field-label">Role</span>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as UserRole })
                }
                className="input-field"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="field-label">Team (optional)</span>
              <select
                value={form.teamId ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    teamId: e.target.value || undefined,
                  })
                }
                className="input-field"
              >
                <option value="">No team</option>
                {teams?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {createMutation.isError && (
            <p className="mt-3 text-sm text-red-600">
              {getApiErrorMessage(createMutation.error, "Failed to create user")}
            </p>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {createMutation.isPending ? "Creating…" : "Create user"}
          </button>
        </form>
      )}

      <section className="mt-8">
        {isLoading && <p className="text-slate-500">Loading users…</p>}
        {isError && (
          <p className="text-red-600">
            {getApiErrorMessage(error, "Failed to load users")}
          </p>
        )}
        {users && (
          <div className="table-shell">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Team</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100">
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {u.team?.name ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
