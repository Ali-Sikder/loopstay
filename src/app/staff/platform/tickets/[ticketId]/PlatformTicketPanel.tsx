"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TICKET_STATUSES, TICKET_STATUS_LABEL, TICKET_PRIORITIES, TICKET_PRIORITY_LABEL } from "@/lib/tickets";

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
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">Status</label>
          <select value={status} disabled={busy} onChange={(e) => updateStatus({ status: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
            {TICKET_STATUSES.map((s) => <option key={s} value={s}>{TICKET_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">Priority</label>
          <select value={priority} disabled={busy} onChange={(e) => updateStatus({ priority: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
            {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{TICKET_PRIORITY_LABEL[p]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">Assigned to</label>
          <select value={assignedToPlatformStaffId ?? ""} disabled={busy}
            onChange={(e) => updateStatus({ assignedToPlatformStaffId: e.target.value || null })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">Unassigned</option>
            {platformAdmins.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <form onSubmit={sendReply} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-700">Reply to hotel (visible to them)</label>
        <textarea required value={reply} onChange={(e) => setReply(e.target.value)} rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <button type="submit" disabled={busy} className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60">Send reply</button>
      </form>

      <form onSubmit={sendNote} className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <label className="block text-sm font-medium text-amber-800">Internal note (hotel never sees this)</label>
        <textarea required value={note} onChange={(e) => setNote(e.target.value)} rows={2}
          className="w-full rounded-lg border border-amber-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500" />
        <button type="submit" disabled={busy} className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60">Add internal note</button>
      </form>
    </div>
  );
}
