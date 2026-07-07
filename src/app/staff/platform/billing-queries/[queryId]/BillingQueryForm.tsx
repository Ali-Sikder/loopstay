"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BILLING_QUERY_STATUSES, BILLING_QUERY_STATUS_LABEL, BILLING_QUERY_PRIORITIES, BILLING_QUERY_PRIORITY_LABEL } from "@/lib/billing";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card>
      <form onSubmit={onSubmit} className="space-y-4">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {saved ? <Alert tone="success">Saved.</Alert> : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField label="Status">
            <select value={values.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
              {BILLING_QUERY_STATUSES.map((s) => <option key={s} value={s}>{BILLING_QUERY_STATUS_LABEL[s]}</option>)}
            </select>
          </FormField>
          <FormField label="Priority">
            <select value={values.priority} onChange={(e) => update("priority", e.target.value)} className={inputClass}>
              {BILLING_QUERY_PRIORITIES.map((p) => <option key={p} value={p}>{BILLING_QUERY_PRIORITY_LABEL[p]}</option>)}
            </select>
          </FormField>
          <FormField label="Follow-up date">
            <input type="date" value={values.followUpAt} onChange={(e) => update("followUpAt", e.target.value)} className={inputClass} />
          </FormField>
        </div>

        <FormField label="Internal notes">
          <textarea value={values.internalNotes} onChange={(e) => update("internalNotes", e.target.value)} rows={3} className={inputClass} />
        </FormField>

        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </Card>
  );
}
