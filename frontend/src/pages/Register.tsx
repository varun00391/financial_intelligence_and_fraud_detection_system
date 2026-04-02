import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";

export function Register() {
  const { register, user, token, ready } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && token && user) navigate("/app", { replace: true });
  }, [ready, token, user, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await register(email, password, fullName.trim() || undefined);
      navigate("/app", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-teal-50 via-white to-violet-50">
      <header className="px-4 py-6">
        <Link to="/" className="inline-flex items-center gap-2 font-display text-lg font-semibold text-ink-800">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-mint-500 to-brand-500 text-sm font-bold text-white">
            AI
          </span>
          AIFIDE
        </Link>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <h1 className="text-center font-display text-3xl font-bold text-ink-900">Create your account</h1>
          <p className="mt-2 text-center text-slate-600">Start exploring your fraud intelligence workspace.</p>

          <form
            onSubmit={onSubmit}
            className="mt-10 space-y-5 rounded-2xl border border-slate-200/90 bg-white p-8 shadow-card"
          >
            {error && (
              <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-100">{error}</div>
            )}
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Your name (optional)</span>
              <input
                type="text"
                autoComplete="name"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-slate-900 outline-none ring-brand-400/40 transition focus:border-brand-400 focus:bg-white focus:ring-2"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <input
                type="email"
                autoComplete="email"
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-slate-900 outline-none ring-brand-400/40 transition focus:border-brand-400 focus:bg-white focus:ring-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Password</span>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-slate-900 outline-none ring-brand-400/40 transition focus:border-brand-400 focus:bg-white focus:ring-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-mint-500 to-brand-500 py-3.5 text-sm font-semibold text-white shadow-md shadow-mint-500/25 transition hover:from-mint-600 hover:to-brand-600 disabled:opacity-60"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
