"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_STAFF_ROLES, ROLE_LABEL } from "@/lib/roles";
import Card from "@/components/ui/Card";
import { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {!canAdd ? <Alert tone="warning">Staff limit reached — raise the limit on the Subscription tab before adding more staff.</Alert> : null}
        {tempPassword ? (
          <Alert tone="success">
            Staff created. Temporary password: <code className="font-mono font-semibold">{tempPassword}</code> — share this with them now, it won&apos;t be shown again.
          </Alert>
        ) : null}
        <div className="flex flex-col gap-3 sm:flex-row">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={`sm:w-1/3 ${inputClass}`} />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={`sm:w-1/3 ${inputClass}`} />
          <select value={role} onChange={(e) => setRole(e.target.value)} className={`sm:w-1/3 ${inputClass}`}>
            {ALL_STAFF_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create staff user"}</Button>
      </form>
    </Card>
  );
}
