import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    "rounded-xl px-3 py-2 text-sm font-semibold transition-all",
    isActive
      ? "bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/80"
      : "text-slate-600 hover:bg-white/80 hover:text-ink-800",
  ].join(" ");

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  const displayName = user?.full_name?.trim() || user?.email?.split("@")[0] || "You";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/40 to-teal-50/50">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-6">
            <Link to="/app" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-mint-500 text-sm font-bold text-white shadow-soft">
                AI
              </span>
              <div>
                <h1 className="font-display text-lg font-semibold leading-tight text-ink-900">AIFIDE</h1>
                <p className="text-xs text-slate-500">Your workspace</p>
              </div>
            </Link>
            <nav className="hidden flex-wrap gap-1 sm:flex">
              <NavLink to="/app" className={navClass} end>
                Overview
              </NavLink>
              <NavLink to="/app/score" className={navClass}>
                Check payment
              </NavLink>
              <NavLink to="/app/alerts" className={navClass}>
                Alerts
              </NavLink>
              <NavLink to="/app/cases" className={navClass}>
                Cases
              </NavLink>
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="hidden text-sm font-medium text-slate-500 transition hover:text-brand-600 sm:inline"
            >
              Home page
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1 shadow-sm">
              <span className="max-w-[140px] truncate text-sm font-medium text-slate-700" title={user?.email}>
                Hi, {displayName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 sm:hidden">
          <NavLink to="/app" className={navClass} end>
            Overview
          </NavLink>
          <NavLink to="/app/score" className={navClass}>
            Check
          </NavLink>
          <NavLink to="/app/alerts" className={navClass}>
            Alerts
          </NavLink>
          <NavLink to="/app/cases" className={navClass}>
            Cases
          </NavLink>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
