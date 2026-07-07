"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HOTEL_STATUSES, HOTEL_STATUS_LABEL, HOTEL_TYPES, HOTEL_TYPE_LABEL, SALES_STATUSES, SALES_STATUS_LABEL } from "@/lib/crm";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

const INITIAL = {
  name: "", slug: "", status: "LEAD", hotelType: "", address: "", website: "",
  contactName: "", contactEmail: "", contactPhone: "", declaredRoomCount: "",
  leadSource: "", salesStatus: "LEAD",
};

export default function NewHotelForm() {
  const router = useRouter();
  const [values, setValues] = useState(INITIAL);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(key: keyof typeof INITIAL, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/staff/platform/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create the hotel.");
        return;
      }
      router.push(`/staff/platform/hotels/${data.hotelId}`);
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

        <FormField label="Hotel name">
          <input required value={values.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Slug" hint="Lowercase letters, numbers, and hyphens only — used in the guest portal URL.">
          <input required value={values.slug} placeholder="e.g. seaside" onChange={(e) => update("slug", e.target.value)} className={inputClass} />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Status">
            <select value={values.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
              {HOTEL_STATUSES.map((s) => <option key={s} value={s}>{HOTEL_STATUS_LABEL[s]}</option>)}
            </select>
          </FormField>
          <FormField label="Sales status">
            <select value={values.salesStatus} onChange={(e) => update("salesStatus", e.target.value)} className={inputClass}>
              {SALES_STATUSES.map((s) => <option key={s} value={s}>{SALES_STATUS_LABEL[s]}</option>)}
            </select>
          </FormField>
        </div>

        <FormField label="Hotel type">
          <select value={values.hotelType} onChange={(e) => update("hotelType", e.target.value)} className={inputClass}>
            <option value="">—</option>
            {HOTEL_TYPES.map((t) => <option key={t} value={t}>{HOTEL_TYPE_LABEL[t]}</option>)}
          </select>
        </FormField>

        <FormField label="Address">
          <input value={values.address} onChange={(e) => update("address", e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Website">
          <input value={values.website} onChange={(e) => update("website", e.target.value)} className={inputClass} />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Main contact name">
            <input value={values.contactName} onChange={(e) => update("contactName", e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Declared room count">
            <input type="number" min={0} value={values.declaredRoomCount} onChange={(e) => update("declaredRoomCount", e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Contact email">
            <input type="email" value={values.contactEmail} onChange={(e) => update("contactEmail", e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Contact phone">
            <input value={values.contactPhone} onChange={(e) => update("contactPhone", e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <FormField label="Lead source">
          <input value={values.leadSource} onChange={(e) => update("leadSource", e.target.value)} className={inputClass} />
        </FormField>

        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create hotel"}</Button>
      </form>
    </Card>
  );
}
