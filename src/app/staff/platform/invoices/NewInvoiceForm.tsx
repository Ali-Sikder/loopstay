"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INVOICE_STATUSES, INVOICE_STATUS_LABEL, PAYMENT_METHOD_NOTES, PAYMENT_METHOD_NOTE_LABEL } from "@/lib/billing";

export default function NewInvoiceForm({ hotels }: { hotels: { id: string; name: string }[] }) {
  const router = useRouter();
  const [hotelId, setHotelId] = useState(hotels[0]?.id ?? "");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [paymentMethodNote, setPaymentMethodNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/platform/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId, invoiceNumber, amount, dueAt, status, paymentMethodNote }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create the invoice.");
        return;
      }
      setInvoiceNumber("");
      setAmount("");
      setDueAt("");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-700">New invoice</h2>
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <div className="grid grid-cols-2 gap-3">
        <select required value={hotelId} onChange={(e) => setHotelId(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <input required value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice number (e.g. INV-1003)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <input required type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <input type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <select value={status} onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{INVOICE_STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      <select value={paymentMethodNote} onChange={(e) => setPaymentMethodNote(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
        <option value="">Payment method — none set</option>
        {PAYMENT_METHOD_NOTES.map((p) => <option key={p} value={p}>{PAYMENT_METHOD_NOTE_LABEL[p]}</option>)}
      </select>
      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Creating…" : "Create invoice"}
      </button>
    </form>
  );
}
