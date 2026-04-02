import { useEffect, useState } from "react";

import { fetchAlerts } from "@/api/client";
import type { Alert } from "@/api/types";

export function Alerts() {
  const [rows, setRows] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAlerts();
        if (!cancelled) {
          setRows(data);
          setErr(null);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Couldn’t load alerts.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-3 text-slate-600">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
        Loading your queue…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Your alert queue</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Higher-risk items appear first so you can focus on what might hurt customers or revenue if left unseen.
        </p>
      </div>
      {err && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{err}</div>
      )}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 px-6 py-12 text-center text-slate-500">
          <p className="font-medium text-slate-700">You’re all caught up</p>
          <p className="mt-1 text-sm">Run a check on the “Check payment” tab to see how alerts appear here.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {rows.map((a) => (
            <li
              key={a.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-medium text-brand-700">{a.transaction_id}</span>
                <span className="text-xs font-semibold text-slate-400">Priority {a.priority}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {a.decision}
                </span>
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
                  {a.risk_tier}
                </span>
                <span className="rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-600">
                  Score {(a.fraud_score * 100).toFixed(1)}%
                </span>
                {a.case_id && (
                  <span className="rounded-full bg-mint-50 px-3 py-1 text-xs font-semibold text-teal-800">
                    Case {a.case_id}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">{a.explanation}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
