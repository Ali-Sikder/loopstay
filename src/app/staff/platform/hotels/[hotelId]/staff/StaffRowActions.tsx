"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StaffRowActions({ hotelId, staffId, active, isSelf }: { hotelId: string; staffId: string; active: boolean; isSelf: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(action: "activate" | "deactivate" | "reset_password") {
    setBusy(true);
    setError(null);
    setTempPassword(null);
    try {
      const res = await fetch(`/api/staff/platform/hotels/${hotelId}/staff/${staffId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Action failed.");
        return;
      }
      if (data.tempPassword) setTempPassword(data.tempPassword);
      router.refresh();
    } catch {
      setError("Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <button type="button" disabled={busy || isSelf} onClick={() => act(active ? "deactivate" : "activate")}
          className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:border-slate-400 disabled:opacity-50">
          {active ? "Deactivate" : "Activate"}
        </button>
        <button type="button" disabled={busy} onClick={() => act("reset_password")}
          className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:border-slate-400 disabled:opacity-50">
          Reset password
        </button>
      </div>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
      {tempPassword ? (
        <p className="mt-1 text-xs text-emerald-700">New temp password: <code className="font-mono font-semibold">{tempPassword}</code></p>
      ) : null}
    </div>
  );
}
