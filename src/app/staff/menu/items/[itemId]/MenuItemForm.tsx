"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORIES, MENU_CATEGORY_LABEL, ORDER_DEPARTMENTS, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";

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
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {saved ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Saved.</p> : null}

      <div>
        <label className="block text-sm font-medium text-slate-700">Item name</label>
        <input required value={values.name} onChange={(e) => update("name", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Category</label>
          <select value={values.category} onChange={(e) => update("category", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{MENU_CATEGORY_LABEL[c]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Department owner</label>
          <select value={values.department} onChange={(e) => update("department", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {ORDER_DEPARTMENTS.map((d) => <option key={d} value={d}>{ORDER_DEPARTMENT_LABEL[d]}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Description</label>
        <textarea value={values.description} onChange={(e) => update("description", e.target.value)} rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Price (AUD)</label>
        <input type="number" min={0} step="0.01" value={values.price} onChange={(e) => update("price", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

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

      <div>
        <label className="block text-sm font-medium text-slate-700">Image</label>
        <div className="mt-1 flex items-center gap-3">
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
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
