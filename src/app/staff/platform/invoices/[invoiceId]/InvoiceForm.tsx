"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INVOICE_STATUSES, INVOICE_STATUS_LABEL, PAYMENT_METHOD_NOTES, PAYMENT_METHOD_NOTE_LABEL } from "@/lib/billing";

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
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {saved ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Saved.</p> : null}

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={saving} onClick={() => save({ status: "PAID" })}
          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50">Mark paid</button>
        <button type="button" disabled={saving} onClick={() => save({ status: "OVERDUE" })}
          className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50">Mark overdue</button>
        <button type="button" disabled={saving} onClick={() => save({ status: "CANCELLED" })}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50">Cancel invoice</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">Amount</label>
          <input type="number" min={0} step="0.01" value={values.amount} onChange={(e) => update("amount", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Currency</label>
          <input value={values.currency} onChange={(e) => update("currency", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Status</label>
          <select value={values.status} onChange={(e) => update("status", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{INVOICE_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">Due date</label>
          <input type="date" value={values.dueAt} onChange={(e) => update("dueAt", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Paid date</label>
          <input type="date" value={values.paidAt} onChange={(e) => update("paidAt", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
      </div>

      <select value={values.paymentMethodNote} onChange={(e) => update("paymentMethodNote", e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
        <option value="">Payment method — none set</option>
        {PAYMENT_METHOD_NOTES.map((p) => <option key={p} value={p}>{PAYMENT_METHOD_NOTE_LABEL[p]}</option>)}
      </select>

      <div>
        <label className="block text-sm font-medium text-slate-700">Notes</label>
        <textarea value={values.notes} onChange={(e) => update("notes", e.target.value)} rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
