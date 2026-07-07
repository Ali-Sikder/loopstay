"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BILLING_QUERY_CATEGORIES, BILLING_QUERY_CATEGORY_LABEL, BILLING_QUERY_PRIORITIES, BILLING_QUERY_PRIORITY_LABEL } from "@/lib/billing";

export default function NewBillingQueryForm({ hotels }: { hotels: { id: string; name: string }[] }) {
  const router = useRouter();
  const [hotelId, setHotelId] = useState(hotels[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(BILLING_QUERY_CATEGORIES[0]);
  const [priority, setPriority] = useState("NORMAL");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/platform/billing-queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId, title, category, priority, amount }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create the billing query.");
        return;
      }
      setTitle("");
      setAmount("");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-700">New billing query</h2>
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <div className="grid grid-cols-2 gap-3">
        <select required value={hotelId} onChange={(e) => setHotelId(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Query title"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {BILLING_QUERY_CATEGORIES.map((c) => <option key={c} value={c}>{BILLING_QUERY_CATEGORY_LABEL[c]}</option>)}
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {BILLING_QUERY_PRIORITIES.map((p) => <option key={p} value={p}>{BILLING_QUERY_PRIORITY_LABEL[p]}</option>)}
        </select>
        <input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (optional)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Creating…" : "Create billing query"}
      </button>
    </form>
  );
}
