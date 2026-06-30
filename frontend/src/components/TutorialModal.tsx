import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTutorial } from "../context/TutorialContext";

type Step = {
  title: string;
  body: React.ReactNode;
};

function getSteps(role: "ADMIN" | "MANAGER" | "EMPLOYEE", name: string): Step[] {
  const roleSection: Step = {
    title: "Your role",
    body:
      role === "ADMIN" ? (
        <p>
          As an <strong>Admin</strong>, you can manage users, teams, cycles, all
          OKRs, and grant extra permissions to others. The Admin section will
          appear here when the UI is built.
        </p>
      ) : role === "MANAGER" ? (
        <p>
          As a <strong>Manager</strong>, you oversee your team&apos;s OKRs, can
          update team-level objectives, and may grant selected permissions to
          employees on your team.
        </p>
      ) : (
        <p>
          As an <strong>Employee</strong>, you manage your own OKRs, log
          check-ins on key results, and comment on objectives. You can also view
          your team&apos;s OKRs.
        </p>
      ),
  };

  return [
    {
      title: `Welcome, ${name}!`,
      body: (
        <p>
          This is the OKR Dashboard proof of concept. It helps teams set{" "}
          <strong>Objectives</strong> and track measurable{" "}
          <strong>Key Results</strong> each quarter.
        </p>
      ),
    },
    {
      title: "Dashboard overview",
      body: (
        <p>
          Your dashboard shows your <strong>role</strong>,{" "}
          <strong>permissions</strong>, and API health. Permissions control what
          you can do — some can be granted to you individually by a manager or
          admin.
        </p>
      ),
    },
    {
      title: "How OKRs work",
      body: (
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Cycles</strong> — quarterly periods (e.g. Q3 2026)
          </li>
          <li>
            <strong>Objectives</strong> — goals at company, team, or individual
            level
          </li>
          <li>
            <strong>Key Results</strong> — measurable outcomes with progress %
          </li>
          <li>
            <strong>Check-ins</strong> — periodic updates that move progress
            forward
          </li>
        </ul>
      ),
    },
    roleSection,
    {
      title: "Replay anytime",
      body: (
        <p>
          Use the <strong>Tutorial</strong> button in the top bar whenever you
          need a refresher. OKR browsing and editing screens are coming next —
          the backend API is already in place.
        </p>
      ),
    },
  ];
}

export function TutorialModal() {
  const { user } = useAuth();
  const { isOpen, closeTutorial } = useTutorial();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) setStepIndex(0);
  }, [isOpen]);

  if (!isOpen || !user) return null;

  const steps = getSteps(user.role, user.name);
  const step = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  function handleClose() {
    setStepIndex(0);
    closeTutorial();
  }

  function handleNext() {
    if (isLast) {
      handleClose();
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
          Step {stepIndex + 1} of {steps.length}
        </div>
        <h2 id="tutorial-title" className="text-xl font-semibold">
          {step.title}
        </h2>
        <div className="mt-4 text-sm leading-relaxed text-slate-600">
          {step.body}
        </div>

        <div className="mt-4 flex gap-1">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= stepIndex ? "bg-slate-900" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            Skip
          </button>
          <div className="flex gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i - 1)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              {isLast ? "Get started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
