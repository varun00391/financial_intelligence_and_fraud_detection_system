import { useState } from "react";

import { scoreTransaction } from "@/api/client";
import type { TransactionScoreResponse } from "@/api/types";

const defaultForm = {
  transaction_id: `txn_${crypto.randomUUID().slice(0, 12)}`,
  account_id: "acc_demo_001",
  amount: "4999",
  currency: "USD",
  merchant_id: "mcc_7011",
  device_fingerprint: "fp_xyz",
  ip_address: "1.2.3.4",
};

export function ScoreTransaction() {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransactionScoreResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const ts = new Date().toISOString();
      const res = await scoreTransaction({
        transaction_id: form.transaction_id,
        account_id: form.account_id,
        amount: Number(form.amount),
        currency: form.currency,
        merchant_id: form.merchant_id,
        device_fingerprint: form.device_fingerprint || null,
        ip_address: form.ip_address || null,
        timestamp: ts,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function field<K extends keyof typeof form>(key: K, label: string, type: string = "text") {
    return (
      <label className="block">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <input
          type={type}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-slate-900 outline-none ring-brand-400/30 transition focus:border-brand-400 focus:bg-white focus:ring-2"
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        />
      </label>
    );
  }

  const decisionStyle =
    result?.decision === "BLOCK"
      ? "bg-rose-100 text-rose-800 ring-rose-200"
      : result?.decision === "APPROVE"
        ? "bg-emerald-100 text-emerald-800 ring-emerald-200"
        : "bg-amber-100 text-amber-900 ring-amber-200";

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Check a payment</h2>
        <p className="mt-2 text-sm text-slate-600">
          Try a sample payment to see how the system scores it, explains the outcome, and opens a case when the risk is
          higher.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card">
        {field("transaction_id", "Payment reference")}
        {field("account_id", "Customer or account ID")}
        <div className="grid grid-cols-2 gap-3">
          {field("amount", "Amount", "number")}
          {field("currency", "Currency")}
        </div>
        {field("merchant_id", "Merchant or category code")}
        {field("device_fingerprint", "Device hint (optional)")}
        {field("ip_address", "IP address (optional)")}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-brand-500 to-mint-500 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-500/20 transition hover:from-brand-600 hover:to-mint-600 disabled:opacity-50"
        >
          {loading ? "Checking…" : "Run check"}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>
      )}

      {result && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${decisionStyle}`}>{result.decision}</span>
            <span className="text-xs text-slate-500">Responded in {result.latency_ms.toFixed(0)} ms</span>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-slate-500">Risk score</dt>
            <dd className="font-mono font-semibold text-ink-900">{(result.fraud_score * 100).toFixed(1)}%</dd>
            <dt className="text-slate-500">Confidence</dt>
            <dd className="font-medium text-slate-800">{(result.confidence * 100).toFixed(0)}%</dd>
            <dt className="text-slate-500">Level</dt>
            <dd className="font-medium text-slate-800">{result.risk_tier}</dd>
            <dt className="text-slate-500">Suggested action</dt>
            <dd className="font-medium text-slate-800">{result.action_taken.replace(/_/g, " ")}</dd>
            {result.case_id && (
              <>
                <dt className="text-slate-500">Case</dt>
                <dd className="font-mono text-sm font-semibold text-brand-700">{result.case_id}</dd>
              </>
            )}
          </dl>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Plain-language summary</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{result.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
