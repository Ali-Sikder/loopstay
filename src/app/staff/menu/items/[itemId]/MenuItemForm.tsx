"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORIES, MENU_CATEGORY_LABEL, ORDER_DEPARTMENTS, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export type MenuItemValues = {
  name: string; category: string; department: string; description: string;
  price: string; complimentary: boolean; available: boolean; imageUrl: string | null;
};

export default function MenuItemForm({ itemId, item }: { itemId: string; item: MenuItemValues }) {
  const router = useRouter();
  const [values, setValues] = useState<MenuItemValues>(item);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof MenuItemValues>(key: K, value: MenuItemValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function onUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("file", file);
      const res = await fetch(`/api/staff/menu/items/${itemId}/upload`, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not upload the image.");
        return;
      }
      update("imageUrl", data.url);
      router.refresh();
    } catch {
      setError("Something went wrong uploading the image.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/staff/menu/items/${itemId}`, {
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

        <FormField label="Item name">
          <input required value={values.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Category">
            <select value={values.category} onChange={(e) => update("category", e.target.value)} className={inputClass}>
              {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{MENU_CATEGORY_LABEL[c]}</option>)}
            </select>
          </FormField>
          <FormField label="Department owner">
            <select value={values.department} onChange={(e) => update("department", e.target.value)} className={inputClass}>
              {ORDER_DEPARTMENTS.map((d) => <option key={d} value={d}>{ORDER_DEPARTMENT_LABEL[d]}</option>)}
            </select>
          </FormField>
        </div>

        <FormField label="Description">
          <textarea value={values.description} onChange={(e) => update("description", e.target.value)} rows={2} className={inputClass} />
        </FormField>

        <FormField label="Price (AUD)">
          <input type="number" min={0} step="0.01" value={values.price} onChange={(e) => update("price", e.target.value)} className={inputClass} />
        </FormField>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={values.complimentary} onChange={(e) => update("complimentary", e.target.checked)} />
            Complimentary
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={values.available} onChange={(e) => update("available", e.target.checked)} />
            Available to guests
          </label>
        </div>

        <FormField label="Image">
          <div className="flex items-center gap-3">
            {values.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={values.imageUrl} alt="" className="h-14 w-14 rounded object-cover" />
            ) : null}
            <input
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onUpload(file);
              }}
              className="text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
            />
            {uploading ? <span className="text-xs text-slate-400">Uploading…</span> : null}
          </div>
        </FormField>

        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </Card>
  );
}
