"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  REQUEST_STATUSES,
  REQUEST_PRIORITIES,
  STATUS_LABEL,
  PRIORITY_LABEL,
} from "@/lib/requests";

export default function StaffRequestPanel({
  requestId,
  status,
  priority,
}: {
  requestId: string;
  status: string;
  priority: string;
}) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [note, setNote] = useState("");
  const [newStatus, setNewStatus] = useState(status);
  const [newPriority, setNewPriority] = useState(priority);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function post(url: string, body: unknown, key: string) {
    setBusy(key);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        router.refresh();
        return true;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Action failed.");
      return false;
    } catch {
      setError("Something went wrong. Please try again.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="mt-8 space-y-6 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <div>
        <h3 className="text-sm font-semibold text-slate-700">Reply to guest</h3>
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={2}
          placeholder="Visible to the guest…"
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
        <button
          onClick={async () => {
            if (!reply.trim()) return;
            if (await post(`/api/staff/requests/${requestId}/reply`, { message: reply }, "reply")) setReply("");
          }}
          disabled={busy === "reply"}
          className="mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {busy === "reply" ? "Sending…" : "Send reply"}
        </button>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-700">Internal note</h3>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Staff-only — not shown to the guest…"
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
        <button
          onClick={async () => {
            if (!note.trim()) return;
            if (await post(`/api/staff/requests/${requestId}/note`, { message: note }, "note")) setNote("");
          }}
          disabled={busy === "note"}
          className="mt-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {busy === "note" ? "Saving…" : "Add note"}
        </button>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-700">Update status &amp; priority</h3>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500">Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            >
              {REQUEST_STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Priority</label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            >
              {REQUEST_PRIORITIES.map((p) => (
                <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() =>
              post(`/api/staff/requests/${requestId}/status`, { status: newStatus, priority: newPriority }, "status")
            }
            disabled={busy === "status"}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {busy === "status" ? "Updating…" : "Update"}
          </button>
        </div>
      </div>
    </section>
  );
}
