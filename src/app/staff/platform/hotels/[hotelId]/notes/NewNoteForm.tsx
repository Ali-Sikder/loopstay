"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CRM_NOTE_TYPES, CRM_NOTE_TYPE_LABEL } from "@/lib/crm";
import Card from "@/components/ui/Card";
import { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <textarea required value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Note…" className={inputClass} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <select value={noteType} onChange={(e) => setNoteType(e.target.value)} className={`sm:w-1/2 ${inputClass}`}>
            {CRM_NOTE_TYPES.map((t) => <option key={t} value={t}>{CRM_NOTE_TYPE_LABEL[t]}</option>)}
          </select>
          <input type="date" value={followUpAt} onChange={(e) => setFollowUpAt(e.target.value)} className={`sm:w-1/2 ${inputClass}`} />
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Adding…" : "Add note"}</Button>
      </form>
    </Card>
  );
}
