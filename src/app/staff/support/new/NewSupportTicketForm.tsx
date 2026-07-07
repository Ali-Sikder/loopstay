"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TICKET_CATEGORIES, TICKET_CATEGORY_LABEL, TICKET_PRIORITIES, TICKET_PRIORITY_LABEL } from "@/lib/tickets";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function NewSupportTicketForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(TICKET_CATEGORIES[0]);
  const [priority, setPriority] = useState("NORMAL");
  const [message, setMessage] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, priority, message, location }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not submit the ticket.");
        return;
      }
      router.push(`/staff/support/${data.ticketId}`);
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

        <FormField label="Title">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Category">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {TICKET_CATEGORIES.map((c) => <option key={c} value={c}>{TICKET_CATEGORY_LABEL[c]}</option>)}
            </select>
          </FormField>
          <FormField label="Priority">
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
              {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{TICKET_PRIORITY_LABEL[p]}</option>)}
            </select>
          </FormField>
        </div>

        <FormField label="Where did this happen? (optional)">
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. /staff/requests" className={inputClass} />
        </FormField>

        <FormField label="Message">
          <textarea required value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className={inputClass} />
        </FormField>

        <Button type="submit" disabled={saving}>{saving ? "Submitting…" : "Submit ticket"}</Button>
      </form>
    </Card>
  );
}
