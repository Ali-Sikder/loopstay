"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEPARTMENTS, DEPARTMENT_LABEL } from "@/lib/tasks";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export type StaffOption = { id: string; name: string; role: string };

export default function AssignmentPanel({
  assignUrl,
  staffOptions,
  assignedToStaffId,
  assignedDepartment,
  dueAtValue,
}: {
  assignUrl: string;
  staffOptions: StaffOption[];
  assignedToStaffId: string | null;
  assignedDepartment: string | null;
  dueAtValue: string;
}) {
  const router = useRouter();
  const [staffId, setStaffId] = useState(assignedToStaffId ?? "");
  const [department, setDepartment] = useState(assignedDepartment ?? "");
  const [dueAt, setDueAt] = useState(dueAtValue);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(assignUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignedToStaffId: staffId || null,
          assignedDepartment: department || null,
          dueAt: dueAt || null,
        }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not update assignment.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Assignment">
      <form onSubmit={onSubmit} className="space-y-3">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {saved ? <Alert tone="success">Assignment updated.</Alert> : null}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Assigned to">
            <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className={inputClass}>
              <option value="">Unassigned</option>
              {staffOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
              ))}
            </select>
          </FormField>
          <FormField label="Department">
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{DEPARTMENT_LABEL[d]}</option>
              ))}
            </select>
          </FormField>
        </div>
        <FormField label="Due date & time">
          <input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className={inputClass} />
        </FormField>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Update assignment"}</Button>
      </form>
    </Card>
  );
}
