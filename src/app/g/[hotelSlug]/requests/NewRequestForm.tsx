"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  REQUEST_TYPES,
  REQUEST_PRIORITIES,
  TYPE_LABEL,
  PRIORITY_LABEL,
} from "@/lib/requests";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function NewRequestForm({
  hotelSlug,
  startOpen,
}: {
  hotelSlug: string;
  startOpen: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [type, setType] = useState<string>("HOUSEKEEPING");
  const [priority, setPriority] = useState<string>("NORMAL");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/guest/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, priority, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.id) {
        setMessage("");
        router.push(`/g/${hotelSlug}/requests/${data.id}`);
        router.refresh();
        return;
      }
      setError(data.error || "Could not send request.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return <Button onClick={() => setOpen(true)} className="w-full">+ New request</Button>;
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Type">
            <select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              {REQUEST_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
            </select>
          </FormField>
          <FormField label="Priority">
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
              {REQUEST_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
            </select>
          </FormField>
        </div>
        <FormField label="Message">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={3}
            placeholder="e.g. Could we get two extra towels, please?"
            className={inputClass}
          />
        </FormField>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} className="flex-1">{loading ? "Sending…" : "Send request"}</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
