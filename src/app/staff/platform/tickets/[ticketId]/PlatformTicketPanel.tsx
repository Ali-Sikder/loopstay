"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TICKET_STATUSES, TICKET_STATUS_LABEL, TICKET_PRIORITIES, TICKET_PRIORITY_LABEL } from "@/lib/tickets";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function PlatformTicketPanel({
  ticketId, status, priority, assignedToPlatformStaffId, platformAdmins,
}: {
  ticketId: string; status: string; priority: string; assignedToPlatformStaffId: string | null;
  platformAdmins: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/staff/platform/tickets/${ticketId}/reply`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: reply }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not send the reply."); return; }
      setReply("");
      router.refresh();
    } finally { setBusy(false); }
  }

  async function sendNote(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/staff/platform/tickets/${ticketId}/note`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not add the note."); return; }
      setNote("");
      router.refresh();
    } finally { setBusy(false); }
  }

  async function updateStatus(patch: { status?: string; priority?: string; assignedToPlatformStaffId?: string | null }) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/staff/platform/tickets/${ticketId}/status`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not update the ticket."); return; }
      router.refresh();
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <Card title="Ticket controls">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField label="Status">
            <select value={status} disabled={busy} onChange={(e) => updateStatus({ status: e.target.value })} className={inputClass}>
              {TICKET_STATUSES.map((s) => <option key={s} value={s}>{TICKET_STATUS_LABEL[s]}</option>)}
            </select>
          </FormField>
          <FormField label="Priority">
            <select value={priority} disabled={busy} onChange={(e) => updateStatus({ priority: e.target.value })} className={inputClass}>
              {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{TICKET_PRIORITY_LABEL[p]}</option>)}
            </select>
          </FormField>
          <FormField label="Assigned to">
            <select value={assignedToPlatformStaffId ?? ""} disabled={busy}
              onChange={(e) => updateStatus({ assignedToPlatformStaffId: e.target.value || null })} className={inputClass}>
              <option value="">Unassigned</option>
              {platformAdmins.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </FormField>
        </div>
      </Card>

      <Card title="Reply to hotel" description="Visible to the hotel's staff">
        <form onSubmit={sendReply} className="space-y-2">
          <textarea required value={reply} onChange={(e) => setReply(e.target.value)} rows={3} className={inputClass} />
          <Button type="submit" disabled={busy}>Send reply</Button>
        </form>
      </Card>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="text-sm font-semibold text-amber-900">Internal note</h2>
        <p className="mt-0.5 text-sm text-amber-700">Hotel never sees this</p>
        <form onSubmit={sendNote} className="mt-4 space-y-2">
          <textarea required value={note} onChange={(e) => setNote(e.target.value)} rows={2}
            className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500" />
          <Button type="submit" disabled={busy} className="!bg-amber-600 hover:!opacity-90">Add internal note</Button>
        </form>
      </div>
    </div>
  );
}
