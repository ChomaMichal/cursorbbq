import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTutorial } from "../context/TutorialContext";
import { RoleBadge } from "./Badges";
import { TutorialModal } from "./TutorialModal";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, clearSession, hasPermission } = useAuth();
  const { openTutorial } = useTutorial();
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-brand-800/30 bg-gradient-to-r from-brand-800 via-brand-700 to-accent-600 shadow-md shadow-brand-900/20">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-lg font-bold tracking-tight text-white"
            >
              OKR Dashboard
            </Link>
            <nav className="flex gap-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link-active" : ""}`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/okrs"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link-active" : ""}`
                }
              >
                OKRs
              </NavLink>
              {hasPermission("user:manage") && (
                <NavLink
                  to="/admin/users"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "nav-link-active" : ""}`
                  }
                >
                  Users
                </NavLink>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm text-white/90">{user.name}</span>
                <RoleBadge role={user.role} />
              </div>
            )}
            <button
              type="button"
              onClick={openTutorial}
              className="btn-ghost-light"
              title="Replay the introduction tutorial"
            >
              Tutorial
            </button>
            <button type="button" onClick={handleLogout} className="btn-ghost-light">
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
