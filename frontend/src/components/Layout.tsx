import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTutorial } from "../context/TutorialContext";
import { TutorialModal } from "./TutorialModal";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, clearSession } = useAuth();
  const { openTutorial } = useTutorial();
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-lg font-semibold">OKR Dashboard</span>
          <div className="flex items-center gap-4">
            {user && (
              <span className="text-sm text-slate-600">{user.name}</span>
            )}
            <button
              type="button"
              onClick={openTutorial}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              title="Replay the introduction tutorial"
            >
              Tutorial
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <TutorialModal />
    </div>
  );
}
