"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CRM_NOTE_TYPES, CRM_NOTE_TYPE_LABEL } from "@/lib/crm";

export default function NewNoteForm({ hotelId }: { hotelId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [noteType, setNoteType] = useState("GENERAL");
  const [followUpAt, setFollowUpAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/staff/platform/hotels/${hotelId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, noteType, followUpAt }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not add the note.");
        return;
      }
      setBody("");
      setFollowUpAt("");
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
      <textarea required value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Note…"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      <div className="flex gap-3">
        <select value={noteType} onChange={(e) => setNoteType(e.target.value)}
          className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {CRM_NOTE_TYPES.map((t) => <option key={t} value={t}>{CRM_NOTE_TYPE_LABEL[t]}</option>)}
        </select>
        <input type="date" value={followUpAt} onChange={(e) => setFollowUpAt(e.target.value)}
          className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Adding…" : "Add note"}
      </button>
    </form>
  );
}
