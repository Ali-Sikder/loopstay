"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PLAN_NAMES, PLAN_NAME_LABEL, BILLING_CYCLES, BILLING_CYCLE_LABEL, SUBSCRIPTION_STATUSES, SUBSCRIPTION_STATUS_LABEL } from "@/lib/subscriptions";

export type SubscriptionValues = {
  planName: string; monthlyPrice: string; billingCycle: string; status: string;
  trialStartAt: string; trialEndAt: string; nextBillingAt: string;
  roomLimit: string; staffLimit: string; featureNotes: string;
};

export default function SubscriptionForm({ hotelId, subscription }: { hotelId: string; subscription: SubscriptionValues }) {
  const router = useRouter();
  const [values, setValues] = useState<SubscriptionValues>(subscription);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update(key: keyof SubscriptionValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/staff/platform/hotels/${hotelId}/subscription`, {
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
      setError(data.error || "Could not save the subscription.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-700">Subscription / plan</h2>
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {saved ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Saved.</p> : null}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Plan</label>
          <select value={values.planName} onChange={(e) => update("planName", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {PLAN_NAMES.map((p) => <option key={p} value={p}>{PLAN_NAME_LABEL[p]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Status</label>
          <select value={values.status} onChange={(e) => update("status", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {SUBSCRIPTION_STATUSES.map((s) => <option key={s} value={s}>{SUBSCRIPTION_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Monthly price</label>
          <input type="number" min={0} step="0.01" value={values.monthlyPrice} onChange={(e) => update("monthlyPrice", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Billing cycle</label>
          <select value={values.billingCycle} onChange={(e) => update("billingCycle", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {BILLING_CYCLES.map((c) => <option key={c} value={c}>{BILLING_CYCLE_LABEL[c]}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Room limit</label>
          <input type="number" min={0} value={values.roomLimit} placeholder="Unlimited" onChange={(e) => update("roomLimit", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
          <p className="mt-1 text-xs text-slate-400">Leave empty for unlimited.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Staff user limit</label>
          <input type="number" min={0} value={values.staffLimit} placeholder="Unlimited" onChange={(e) => update("staffLimit", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
          <p className="mt-1 text-xs text-slate-400">Leave empty for unlimited.</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Trial start</label>
          <input type="date" value={values.trialStartAt} onChange={(e) => update("trialStartAt", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Trial end</label>
          <input type="date" value={values.trialEndAt} onChange={(e) => update("trialEndAt", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Next billing date</label>
          <input type="date" value={values.nextBillingAt} onChange={(e) => update("nextBillingAt", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Feature access notes</label>
        <textarea value={values.featureNotes} onChange={(e) => update("featureNotes", e.target.value)} rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Saving…" : "Save subscription"}
      </button>
    </form>
  );
}
