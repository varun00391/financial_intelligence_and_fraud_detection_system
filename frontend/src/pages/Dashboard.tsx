import { useEffect, useState } from "react";

import { fetchAlerts, fetchCases, fetchHealth } from "@/api/client";

export function Dashboard() {
  const [health, setHealth] = useState<string>("…");
  const [alertCount, setAlertCount] = useState<number | null>(null);
  const [caseCount, setCaseCount] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [h, alerts, cases] = await Promise.all([fetchHealth(), fetchAlerts(), fetchCases()]);
        if (cancelled) return;
        setHealth(h.status === "ok" ? "All good" : h.status);
        setAlertCount(alerts.length);
        setCaseCount(cases.length);
        setErr(null);
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "We couldn’t load your overview.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    {
      label: "System status",
      value: health,
      hint: "Your workspace connection to the scoring service",
      accent: "from-violet-50 to-indigo-50 border-indigo-100",
    },
    {
      label: "Items in your queue",
      value: alertCount === null ? "…" : String(alertCount),
      hint: "Payments or events that may need a second look",
      accent: "from-rose-50 to-orange-50 border-rose-100",
    },
    {
      label: "Open investigations",
      value: caseCount === null ? "…" : String(caseCount),
      hint: "Grouped items your team is tracking together",
      accent: "from-teal-50 to-cyan-50 border-teal-100",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Your overview</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          A quick snapshot of what needs attention and how the platform is running—so you can start the day with
          clarity, not clutter.
        </p>
      </div>

      {err && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {err}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`rounded-2xl border bg-gradient-to-br ${c.accent} p-6 shadow-sm transition hover:shadow-md`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{c.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-ink-900">{c.value}</p>
            <p className="mt-2 text-sm leading-snug text-slate-600">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h3 className="font-display text-lg font-bold text-ink-900">How decisions are grouped</h3>
        <p className="mt-1 text-sm text-slate-600">
          When a payment is checked, it lands in one of four bands—from smooth sailing to stop and review. You’ll see
          the outcome on each result.
        </p>
        <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <li className="flex items-start gap-2 rounded-xl bg-emerald-50/80 px-4 py-3 ring-1 ring-emerald-100">
            <span className="font-semibold text-emerald-700">All clear</span>
            <span className="text-slate-600">— looks routine; keep flowing.</span>
          </li>
          <li className="flex items-start gap-2 rounded-xl bg-amber-50/80 px-4 py-3 ring-1 ring-amber-100">
            <span className="font-semibold text-amber-800">Extra check</span>
            <span className="text-slate-600">— ask for a quick verification step.</span>
          </li>
          <li className="flex items-start gap-2 rounded-xl bg-orange-50/80 px-4 py-3 ring-1 ring-orange-100">
            <span className="font-semibold text-orange-800">Review</span>
            <span className="text-slate-600">— pause and look before releasing.</span>
          </li>
          <li className="flex items-start gap-2 rounded-xl bg-rose-50/80 px-4 py-3 ring-1 ring-rose-100">
            <span className="font-semibold text-rose-700">Stop</span>
            <span className="text-slate-600">— block until your policy says otherwise.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
