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
import FormField, { inputClass, inputErrorClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function NewRequestForm({
  hotelSlug,
  startOpen,
  initialType,
}: {
  hotelSlug: string;
  startOpen: boolean;
  initialType?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen || !!initialType);
  const [type, setType] = useState<string>(initialType && REQUEST_TYPES.includes(initialType) ? initialType : "HOUSEKEEPING");
  const [priority, setPriority] = useState<string>("NORMAL");
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!message.trim()) {
      setMessageError("Please tell us what you need.");
      return;
    }
    setMessageError(null);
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
        router.push(`/g/${hotelSlug}/requests/${data.id}?sent=1`);
        router.refresh();
        return;
      }
      setError(data.error || "Could not send request.");
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="w-full">
        + New request
      </Button>
    );
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="What do you need?" htmlFor="request-type">
            <select id="request-type" value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              {REQUEST_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
            </select>
          </FormField>
          <FormField label="How urgent?" htmlFor="request-priority">
            <select id="request-priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
              {REQUEST_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
            </select>
          </FormField>
        </div>
        <FormField label={`${TYPE_LABEL[type]} request`} htmlFor="request-message" error={messageError}>
          <textarea
            id="request-message"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (messageError && e.target.value.trim()) setMessageError(null);
            }}
            rows={3}
            placeholder="e.g. Could we get two extra towels, please?"
            className={messageError ? inputErrorClass : inputClass}
            aria-invalid={!!messageError}
          />
        </FormField>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex gap-2">
          <Button type="submit" loading={loading} className="flex-1">
            {loading ? "Sending…" : "Send request"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
