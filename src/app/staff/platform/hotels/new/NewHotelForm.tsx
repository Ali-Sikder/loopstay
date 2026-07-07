"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HOTEL_STATUSES, HOTEL_STATUS_LABEL, HOTEL_TYPES, HOTEL_TYPE_LABEL, SALES_STATUSES, SALES_STATUS_LABEL } from "@/lib/crm";

const INITIAL = {
  name: "", slug: "", status: "LEAD", hotelType: "", address: "", website: "",
  contactName: "", contactEmail: "", contactPhone: "", declaredRoomCount: "",
  leadSource: "", salesStatus: "LEAD",
};

export default function NewHotelForm() {
  const router = useRouter();
  const [values, setValues] = useState(INITIAL);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(key: keyof typeof INITIAL, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/platform/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create the hotel.");
        return;
      }
      router.push(`/staff/platform/hotels/${data.hotelId}`);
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
        <label className="block text-sm font-medium text-slate-700">Hotel name</label>
        <input required value={values.name} onChange={(e) => update("name", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Slug</label>
        <input required value={values.slug} placeholder="e.g. seaside" onChange={(e) => update("slug", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <p className="mt-1 text-xs text-slate-400">Lowercase letters, numbers, and hyphens only — used in the guest portal URL.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Status</label>
          <select value={values.status} onChange={(e) => update("status", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {HOTEL_STATUSES.map((s) => <option key={s} value={s}>{HOTEL_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Sales status</label>
          <select value={values.salesStatus} onChange={(e) => update("salesStatus", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            {SALES_STATUSES.map((s) => <option key={s} value={s}>{SALES_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Hotel type</label>
        <select value={values.hotelType} onChange={(e) => update("hotelType", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          <option value="">—</option>
          {HOTEL_TYPES.map((t) => <option key={t} value={t}>{HOTEL_TYPE_LABEL[t]}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Address</label>
        <input value={values.address} onChange={(e) => update("address", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Website</label>
        <input value={values.website} onChange={(e) => update("website", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Main contact name</label>
          <input value={values.contactName} onChange={(e) => update("contactName", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Declared room count</label>
          <input type="number" min={0} value={values.declaredRoomCount} onChange={(e) => update("declaredRoomCount", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Contact email</label>
          <input type="email" value={values.contactEmail} onChange={(e) => update("contactEmail", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Contact phone</label>
          <input value={values.contactPhone} onChange={(e) => update("contactPhone", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Lead source</label>
        <input value={values.leadSource} onChange={(e) => update("leadSource", e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Creating…" : "Create hotel"}
      </button>
    </form>
  );
}
