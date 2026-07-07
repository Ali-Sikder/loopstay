"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_STAFF_ROLES, ROLE_LABEL } from "@/lib/roles";

export default function AddStaffForm({ hotelId, canAdd }: { hotelId: string; canAdd: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(ALL_STAFF_ROLES[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setTempPassword(null);
    try {
      const res = await fetch(`/api/staff/platform/hotels/${hotelId}/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create the staff user.");
        return;
      }
      setName("");
      setEmail("");
      setTempPassword(data.tempPassword);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {!canAdd ? <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">Staff limit reached — raise the limit on the hotel detail page before adding more staff.</p> : null}
      {tempPassword ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Staff created. Temporary password: <code className="font-mono font-semibold">{tempPassword}</code> — share this with them now, it won&apos;t be shown again.
        </p>
      ) : null}
      <div className="flex gap-3">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name"
          className="w-1/3 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
          className="w-1/3 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
        <select value={role} onChange={(e) => setRole(e.target.value)}
          className="w-1/3 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
          {ALL_STAFF_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select>
      </div>
      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Creating…" : "Create staff user"}
      </button>
    </form>
  );
}
