"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PLAN_NAMES, PLAN_NAME_LABEL, BILLING_CYCLES, BILLING_CYCLE_LABEL, SUBSCRIPTION_STATUSES, SUBSCRIPTION_STATUS_LABEL } from "@/lib/subscriptions";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {saved ? <Alert tone="success">Saved.</Alert> : null}

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Plan">
          <select value={values.planName} onChange={(e) => update("planName", e.target.value)} className={inputClass}>
            <option value="">—</option>
            {PLAN_NAMES.map((p) => <option key={p} value={p}>{PLAN_NAME_LABEL[p]}</option>)}
          </select>
        </FormField>
        <FormField label="Status">
          <select value={values.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
            <option value="">—</option>
            {SUBSCRIPTION_STATUSES.map((s) => <option key={s} value={s}>{SUBSCRIPTION_STATUS_LABEL[s]}</option>)}
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Monthly price">
          <input type="number" min={0} step="0.01" value={values.monthlyPrice} onChange={(e) => update("monthlyPrice", e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Billing cycle">
          <select value={values.billingCycle} onChange={(e) => update("billingCycle", e.target.value)} className={inputClass}>
            <option value="">—</option>
            {BILLING_CYCLES.map((c) => <option key={c} value={c}>{BILLING_CYCLE_LABEL[c]}</option>)}
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Room limit" hint="Leave empty for unlimited.">
          <input type="number" min={0} value={values.roomLimit} placeholder="Unlimited" onChange={(e) => update("roomLimit", e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Staff user limit" hint="Leave empty for unlimited.">
          <input type="number" min={0} value={values.staffLimit} placeholder="Unlimited" onChange={(e) => update("staffLimit", e.target.value)} className={inputClass} />
        </FormField>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <FormField label="Trial start">
          <input type="date" value={values.trialStartAt} onChange={(e) => update("trialStartAt", e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Trial end">
          <input type="date" value={values.trialEndAt} onChange={(e) => update("trialEndAt", e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Next billing date">
          <input type="date" value={values.nextBillingAt} onChange={(e) => update("nextBillingAt", e.target.value)} className={inputClass} />
        </FormField>
      </div>

      <FormField label="Feature access notes">
        <textarea value={values.featureNotes} onChange={(e) => update("featureNotes", e.target.value)} rows={2} className={inputClass} />
      </FormField>

      <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save subscription"}</Button>
    </form>
  );
}
