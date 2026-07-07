"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INVOICE_STATUSES, INVOICE_STATUS_LABEL, PAYMENT_METHOD_NOTES, PAYMENT_METHOD_NOTE_LABEL } from "@/lib/billing";
import Card from "@/components/ui/Card";
import { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card title="New invoice">
      <form onSubmit={onSubmit} className="space-y-3">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select required value={hotelId} onChange={(e) => setHotelId(e.target.value)} className={inputClass}>
            {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          <input required value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice number (e.g. INV-1003)" className={inputClass} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input required type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" className={inputClass} />
          <input type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className={inputClass} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{INVOICE_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <select value={paymentMethodNote} onChange={(e) => setPaymentMethodNote(e.target.value)} className={inputClass}>
          <option value="">Payment method — none set</option>
          {PAYMENT_METHOD_NOTES.map((p) => <option key={p} value={p}>{PAYMENT_METHOD_NOTE_LABEL[p]}</option>)}
        </select>
        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create invoice"}</Button>
      </form>
    </Card>
  );
}
