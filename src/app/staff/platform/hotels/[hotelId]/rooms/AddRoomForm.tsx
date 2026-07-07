"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddRoomForm({ hotelId, canAdd }: { hotelId: string; canAdd: boolean }) {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [type, setType] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/staff/platform/hotels/${hotelId}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number, type }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not add the room.");
        return;
      }
      setNumber("");
      setType("");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {!canAdd ? <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">Room limit reached — raise the limit on the hotel detail page before adding more rooms.</p> : null}
      <div className="flex gap-3">
        <input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Room number"
          className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <input value={type} onChange={(e) => setType(e.target.value)} placeholder="Type (optional)"
          className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Adding…" : "Add room"}
      </button>
    </form>
  );
}
