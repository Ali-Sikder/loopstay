"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {!canAdd ? <Alert tone="warning">Room limit reached — raise the limit on the Subscription tab before adding more rooms.</Alert> : null}
        <div className="flex flex-col gap-3 sm:flex-row">
          <input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Room number" className={`sm:w-1/2 ${inputClass}`} />
          <input value={type} onChange={(e) => setType(e.target.value)} placeholder="Type (optional)" className={`sm:w-1/2 ${inputClass}`} />
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Adding…" : "Add room"}</Button>
      </form>
    </Card>
  );
}
