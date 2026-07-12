"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FEEDBACK_STATUSES, FEEDBACK_STATUS_LABEL } from "@/lib/feedback";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Toast from "@/components/ui/Toast";

export default function StaffFeedbackPanel({ feedbackId, status }: { feedbackId: string; status: string }) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [note, setNote] = useState("");
  const [newStatus, setNewStatus] = useState(status);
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
            onChange={(e) => setReply(e.target.value)}
            rows={2}
            placeholder="Visible to the guest…"
            className={`mt-2 ${inputClass}`}
          />
          <Button
            onClick={async () => {
              if (!reply.trim()) return;
              if (await post(`/api/staff/feedback/${feedbackId}/reply`, { message: reply }, "reply", "Reply sent to guest")) setReply("");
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
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Staff-only — not shown to the guest…"
            className={`mt-2 ${inputClass}`}
          />
          <Button
            variant="secondary"
            onClick={async () => {
              if (!note.trim()) return;
              if (await post(`/api/staff/feedback/${feedbackId}/note`, { message: note }, "note", "Internal note added")) setNote("");
            }}
            loading={busy === "note"}
            className="mt-2"
          >
            {busy === "note" ? "Saving…" : "Add note"}
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-700">Update status</h3>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <FormField label="Status">
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={inputClass}>
                {FEEDBACK_STATUSES.map((s) => <option key={s} value={s}>{FEEDBACK_STATUS_LABEL[s]}</option>)}
              </select>
            </FormField>
            <Button
              onClick={() => post(`/api/staff/feedback/${feedbackId}/status`, { status: newStatus }, "status", "Status updated")}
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
