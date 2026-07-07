"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INVOICE_STATUSES, INVOICE_STATUS_LABEL, PAYMENT_METHOD_NOTES, PAYMENT_METHOD_NOTE_LABEL } from "@/lib/billing";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export type InvoiceValues = {
  amount: string; currency: string; dueAt: string; paidAt: string;
  status: string; paymentMethodNote: string; notes: string;
};

export default function InvoiceForm({ invoiceId, invoice }: { invoiceId: string; invoice: InvoiceValues }) {
  const router = useRouter();
  const [values, setValues] = useState<InvoiceValues>(invoice);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update(key: keyof InvoiceValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function save(overrides: Partial<InvoiceValues> = {}) {
    setSaving(true);
    setError(null);
    setSaved(false);
    const payload = { ...values, ...overrides };
    try {
      const res = await fetch(`/api/staff/platform/invoices/${invoiceId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setValues(payload);
        setSaved(true);
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save the invoice.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {saved ? <Alert tone="success">Saved.</Alert> : null}

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="success" size="sm" disabled={saving} onClick={() => save({ status: "PAID" })}>Mark paid</Button>
          <Button type="button" variant="danger" size="sm" disabled={saving} onClick={() => save({ status: "OVERDUE" })}>Mark overdue</Button>
          <Button type="button" variant="secondary" size="sm" disabled={saving} onClick={() => save({ status: "CANCELLED" })}>Cancel invoice</Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField label="Amount">
            <input type="number" min={0} step="0.01" value={values.amount} onChange={(e) => update("amount", e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Currency">
            <input value={values.currency} onChange={(e) => update("currency", e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Status">
            <select value={values.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
              {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{INVOICE_STATUS_LABEL[s]}</option>)}
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Due date">
            <input type="date" value={values.dueAt} onChange={(e) => update("dueAt", e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Paid date">
            <input type="date" value={values.paidAt} onChange={(e) => update("paidAt", e.target.value)} className={inputClass} />
          </FormField>
        </div>

        <FormField label="Payment method">
          <select value={values.paymentMethodNote} onChange={(e) => update("paymentMethodNote", e.target.value)} className={inputClass}>
            <option value="">None set</option>
            {PAYMENT_METHOD_NOTES.map((p) => <option key={p} value={p}>{PAYMENT_METHOD_NOTE_LABEL[p]}</option>)}
          </select>
        </FormField>

        <FormField label="Notes">
          <textarea value={values.notes} onChange={(e) => update("notes", e.target.value)} rows={2} className={inputClass} />
        </FormField>

        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </Card>
  );
}
