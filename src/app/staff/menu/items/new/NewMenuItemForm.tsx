"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORIES, MENU_CATEGORY_LABEL, ORDER_DEPARTMENTS, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";

export default function NewMenuItemForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(MENU_CATEGORIES[0]);
  const [department, setDepartment] = useState("OTHER");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [complimentary, setComplimentary] = useState(false);
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/menu/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, department, description, price, complimentary, available }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create the item.");
        return;
      }
      router.push(`/staff/menu/items/${data.itemId}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <div>
        <label className="block text-sm font-medium text-slate-700">Item name</label>
        <input required value={name} onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{MENU_CATEGORY_LABEL[c]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Department owner</label>
          <select value={department} onChange={(e) => setDepartment(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {ORDER_DEPARTMENTS.map((d) => <option key={d} value={d}>{ORDER_DEPARTMENT_LABEL[d]}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Price (AUD)</label>
        <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={complimentary} onChange={(e) => setComplimentary(e.target.checked)} />
          Complimentary
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
          Available to guests
        </label>
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Creating…" : "Create item"}
      </button>
    </form>
  );
}
