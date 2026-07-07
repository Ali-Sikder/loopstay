"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORIES, MENU_CATEGORY_LABEL, ORDER_DEPARTMENTS, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card>
      <form onSubmit={onSubmit} className="space-y-4">
        {error ? <Alert tone="error">{error}</Alert> : null}

        <FormField label="Item name">
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Category">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{MENU_CATEGORY_LABEL[c]}</option>)}
            </select>
          </FormField>
          <FormField label="Department owner">
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClass}>
              {ORDER_DEPARTMENTS.map((d) => <option key={d} value={d}>{ORDER_DEPARTMENT_LABEL[d]}</option>)}
            </select>
          </FormField>
        </div>

        <FormField label="Description">
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputClass} />
        </FormField>

        <FormField label="Price (AUD)">
          <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
        </FormField>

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

        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create item"}</Button>
      </form>
    </Card>
  );
}
