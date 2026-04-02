import { useEffect, useState } from "react";

import { fetchCases } from "@/api/client";
import type { CaseRow } from "@/api/types";

export function Cases() {
  const [rows, setRows] = useState<CaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchCases();
        if (!cancelled) {
          setRows(data);
          setErr(null);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Couldn’t load cases.");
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
        Loading cases…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Investigations</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Cases bundle related alerts so your team can work one story at a time instead of chasing scattered threads.
        </p>
      </div>
      {err && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{err}</div>
      )}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 px-6 py-12 text-center text-slate-500">
          <p className="font-medium text-slate-700">No open cases yet</p>
          <p className="mt-1 text-sm">Cases appear when activity crosses a higher review threshold.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {rows.map((c) => (
            <li key={c.id} className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-ink-900">{c.case_id}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {c.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-500">{c.alert_count} linked alert{c.alert_count === 1 ? "" : "s"}</p>
              {c.summary && <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-4">{c.summary}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
