"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  REQUEST_STATUSES,
  REQUEST_PRIORITIES,
  STATUS_LABEL,
  PRIORITY_LABEL,
} from "@/lib/requests";
import Card from "@/components/ui/Card";
import FormField, { inputClass, inputErrorClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Toast from "@/components/ui/Toast";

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
  const [replyError, setReplyError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState(status);
  const [newPriority, setNewPriority] = useState(priority);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function post(url: string, body: unknown, key: string, successMessage: string) {
    setBusy(key);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setToast(successMessage);
        router.refresh();
        return true;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Action failed. Please try again.");
      return false;
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="mb-6">
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        <div>
          <h3 className="text-sm font-semibold text-slate-700">Reply to guest</h3>
          <textarea
            value={reply}
            onChange={(e) => {
              setReply(e.target.value);
              if (replyError && e.target.value.trim()) setReplyError(null);
            }}
            rows={2}
            placeholder="Visible to the guest…"
            aria-label="Reply to guest"
            aria-invalid={!!replyError}
            className={`mt-2 ${replyError ? inputErrorClass : inputClass}`}
          />
          {replyError ? <p className="mt-1 text-xs font-medium text-red-600" role="alert">{replyError}</p> : null}
          <Button
            onClick={async () => {
              if (!reply.trim()) {
                setReplyError("Write a reply first.");
                return;
              }
              if (await post(`/api/staff/requests/${requestId}/reply`, { message: reply }, "reply", "Reply sent to guest")) setReply("");
            }}
            loading={busy === "reply"}
            className="mt-2"
          >
            {busy === "reply" ? "Sending…" : "Send reply"}
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-700">Internal note</h3>
          <textarea
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (noteError && e.target.value.trim()) setNoteError(null);
            }}
            rows={2}
            placeholder="Staff-only — not shown to the guest…"
            aria-label="Internal note"
            aria-invalid={!!noteError}
            className={`mt-2 ${noteError ? inputErrorClass : inputClass}`}
          />
          {noteError ? <p className="mt-1 text-xs font-medium text-red-600" role="alert">{noteError}</p> : null}
          <Button
            variant="secondary"
            onClick={async () => {
              if (!note.trim()) {
                setNoteError("Write a note first.");
                return;
              }
              if (await post(`/api/staff/requests/${requestId}/note`, { message: note }, "note", "Internal note added")) setNote("");
            }}
            loading={busy === "note"}
            className="mt-2"
          >
            {busy === "note" ? "Saving…" : "Add note"}
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-700">Update status &amp; priority</h3>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <FormField label="Status" htmlFor="request-status">
              <select id="request-status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={inputClass}>
                {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </FormField>
            <FormField label="Priority" htmlFor="request-priority">
              <select id="request-priority" value={newPriority} onChange={(e) => setNewPriority(e.target.value)} className={inputClass}>
                {REQUEST_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </FormField>
            <Button
              onClick={() => post(`/api/staff/requests/${requestId}/status`, { status: newStatus, priority: newPriority }, "status", "Request updated")}
              loading={busy === "status"}
            >
              {busy === "status" ? "Updating…" : "Update"}
            </Button>
          </div>
        </div>
      </div>
      {toast ? <Toast message={toast} onDone={() => setToast(null)} /> : null}
    </Card>
  );
}
