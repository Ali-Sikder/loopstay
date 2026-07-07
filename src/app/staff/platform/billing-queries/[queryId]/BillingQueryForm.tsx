"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BILLING_QUERY_STATUSES, BILLING_QUERY_STATUS_LABEL, BILLING_QUERY_PRIORITIES, BILLING_QUERY_PRIORITY_LABEL } from "@/lib/billing";

export type BillingQueryValues = { status: string; priority: string; followUpAt: string; internalNotes: string };

export default function BillingQueryForm({ queryId, query }: { queryId: string; query: BillingQueryValues }) {
  const router = useRouter();
  const [values, setValues] = useState<BillingQueryValues>(query);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update(key: keyof BillingQueryValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/staff/platform/billing-queries/${queryId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save changes.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {saved ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Saved.</p> : null}

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">Status</label>
          <select value={values.status} onChange={(e) => update("status", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {BILLING_QUERY_STATUSES.map((s) => <option key={s} value={s}>{BILLING_QUERY_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Priority</label>
          <select value={values.priority} onChange={(e) => update("priority", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {BILLING_QUERY_PRIORITIES.map((p) => <option key={p} value={p}>{BILLING_QUERY_PRIORITY_LABEL[p]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Follow-up date</label>
          <input type="date" value={values.followUpAt} onChange={(e) => update("followUpAt", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Internal notes</label>
        <textarea value={values.internalNotes} onChange={(e) => update("internalNotes", e.target.value)} rows={3}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
