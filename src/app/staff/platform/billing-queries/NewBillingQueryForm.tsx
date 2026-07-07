"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BILLING_QUERY_CATEGORIES, BILLING_QUERY_CATEGORY_LABEL, BILLING_QUERY_PRIORITIES, BILLING_QUERY_PRIORITY_LABEL } from "@/lib/billing";
import Card from "@/components/ui/Card";
import { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card title="New billing query">
      <form onSubmit={onSubmit} className="space-y-3">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select required value={hotelId} onChange={(e) => setHotelId(e.target.value)} className={inputClass}>
            {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Query title" className={inputClass} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            {BILLING_QUERY_CATEGORIES.map((c) => <option key={c} value={c}>{BILLING_QUERY_CATEGORY_LABEL[c]}</option>)}
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
            {BILLING_QUERY_PRIORITIES.map((p) => <option key={p} value={p}>{BILLING_QUERY_PRIORITY_LABEL[p]}</option>)}
          </select>
          <input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (optional)" className={inputClass} />
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create billing query"}</Button>
      </form>
    </Card>
  );
}
