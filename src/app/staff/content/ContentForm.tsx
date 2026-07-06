"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type HotelContent = {
  name: string;
  brandColor: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  wifiInfo: string | null;
  parkingInfo: string | null;
  breakfastInfo: string | null;
  checkoutInfo: string | null;
  emergencyInfo: string | null;
};

const FIELDS: { key: keyof HotelContent; label: string; placeholder?: string; textarea?: boolean }[] = [
  { key: "name", label: "Hotel name" },
  { key: "brandColor", label: "Brand color (hex)", placeholder: "#0f766e" },
  { key: "logoUrl", label: "Logo URL", placeholder: "https://…" },
  { key: "coverImageUrl", label: "Cover image URL", placeholder: "https://…" },
  { key: "wifiInfo", label: "Wi-Fi info", textarea: true },
  { key: "parkingInfo", label: "Parking info", textarea: true },
  { key: "breakfastInfo", label: "Breakfast info", textarea: true },
  { key: "checkoutInfo", label: "Checkout info", textarea: true },
  { key: "emergencyInfo", label: "Emergency info", textarea: true },
];

export default function ContentForm({ hotel }: { hotel: HotelContent }) {
  const router = useRouter();
  const [values, setValues] = useState<HotelContent>(hotel);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update(key: keyof HotelContent, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/staff/content", {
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

      {FIELDS.map((f) => (
        <div key={f.key}>
          <label className="block text-sm font-medium text-slate-700">{f.label}</label>
          {f.textarea ? (
            <textarea
              value={values[f.key] ?? ""}
              onChange={(e) => update(f.key, e.target.value)}
              rows={2}
              placeholder={f.placeholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
          ) : (
            <input
              value={values[f.key] ?? ""}
              onChange={(e) => update(f.key, e.target.value)}
              placeholder={f.placeholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
