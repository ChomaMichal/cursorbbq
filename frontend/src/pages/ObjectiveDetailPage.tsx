import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchObjective } from "../api/objectives";
import {
  createKeyResult,
  fetchKeyResults,
  type CreateKeyResultInput,
} from "../api/keyResults";
import { StatusBadge } from "../components/Badges";
import { getApiErrorMessage } from "../lib/apiError";

export function ObjectiveDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [showKrForm, setShowKrForm] = useState(false);
  const [krForm, setKrForm] = useState({
    title: "",
    startValue: 0,
    targetValue: 100,
    currentValue: 0,
  });

  const { data: objective, isLoading, isError, error } = useQuery({
    queryKey: ["objectives", id],
    queryFn: () => fetchObjective(id!),
    enabled: !!id,
  });

  const { data: keyResults } = useQuery({
    queryKey: ["keyResults", id],
    queryFn: () => fetchKeyResults(id!),
    enabled: !!id,
  });

  const createKrMutation = useMutation({
    mutationFn: (input: CreateKeyResultInput) => createKeyResult(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["keyResults", id] });
      queryClient.invalidateQueries({ queryKey: ["objectives"] });
      queryClient.invalidateQueries({ queryKey: ["objectives", id] });
      setShowKrForm(false);
      setKrForm({ title: "", startValue: 0, targetValue: 100, currentValue: 0 });
    },
  });

  function handleKrSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    createKrMutation.mutate({
      objectiveId: id,
      ...krForm,
    });
  }

  if (isLoading) {
    return (
      <div className="page-container">
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  if (isError || !objective) {
    return (
      <div className="page-container">
        <Link to="/okrs" className="text-sm font-medium text-brand-600 hover:text-brand-800">
          ← Back to OKRs
        </Link>
        <p className="mt-4 text-red-600">
          {getApiErrorMessage(error, "Objective not found")}
        </p>
      </div>
    );
  }

  const krs = keyResults ?? objective.keyResults ?? [];

  return (
    <div className="page-container">
      <Link to="/okrs" className="text-sm font-medium text-brand-600 hover:text-brand-800">
        ← Back to OKRs
      </Link>

      <header className="mt-4">
        <h1 className="page-title">{objective.title}</h1>
        {objective.description && (
          <p className="mt-2 text-slate-600">{objective.description}</p>
        )}
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
          <div>
            <dt className="inline font-medium">Cycle: </dt>
            <dd className="inline">{objective.cycle.name}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Level: </dt>
            <dd className="inline">{objective.level}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Owner: </dt>
            <dd className="inline">{objective.owner.name}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-slate-500">Status: </dt>
            <dd className="inline">
              <StatusBadge status={objective.status} />
            </dd>
          </div>
        </dl>
      </header>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Key results</h2>
          <button
            type="button"
            onClick={() => setShowKrForm((v) => !v)}
            className="btn-secondary"
          >
            {showKrForm ? "Cancel" : "Add key result"}
          </button>
        </div>

        {showKrForm && (
          <form
            onSubmit={handleKrSubmit}
            className="card-accent mt-4"
          >
            <label className="block text-sm">
              <span className="field-label">Title</span>
              <input
                required
                placeholder="e.g. Onboard 50 new users"
                value={krForm.title}
                onChange={(e) =>
                  setKrForm({ ...krForm, title: e.target.value })
                }
                className="input-field"
              />
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="block text-sm">
                <span className="field-label">Start</span>
                <input
                  type="number"
                  value={krForm.startValue}
                  onChange={(e) =>
                    setKrForm({
                      ...krForm,
                      startValue: Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </label>
              <label className="block text-sm">
                <span className="field-label">Target</span>
                <input
                  type="number"
                  required
                  value={krForm.targetValue}
                  onChange={(e) =>
                    setKrForm({
                      ...krForm,
                      targetValue: Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </label>
              <label className="block text-sm">
                <span className="field-label">Current</span>
                <input
                  type="number"
                  value={krForm.currentValue}
                  onChange={(e) =>
                    setKrForm({
                      ...krForm,
                      currentValue: Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </label>
            </div>
            {createKrMutation.isError && (
              <p className="mt-2 text-sm text-red-600">
                {getApiErrorMessage(
                  createKrMutation.error,
                  "Failed to create key result",
                )}
              </p>
            )}
            <button
              type="submit"
              disabled={createKrMutation.isPending}
              className="btn-primary mt-3"
            >
              {createKrMutation.isPending ? "Adding…" : "Add key result"}
            </button>
          </form>
        )}

        <ul className="mt-4 space-y-3">
          {krs.length === 0 && (
            <li className="text-sm text-slate-500">
              No key results yet. Add one to track measurable progress.
            </li>
          )}
          {krs.map((kr) => (
            <li
              key={kr.id}
              className="card border-l-4 border-l-brand-400"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium">{kr.title}</span>
                <span className="text-sm font-semibold text-brand-700">
                  {Math.round(kr.progress)}%
                </span>
              </div>
              <div className="progress-track mt-2">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, Math.max(0, kr.progress))}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {kr.currentValue} / {kr.targetValue} (from {kr.startValue})
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
