"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  HOTEL_STATUSES, HOTEL_STATUS_LABEL, ACCOUNT_HEALTHS, ACCOUNT_HEALTH_LABEL,
  HOTEL_TYPES, HOTEL_TYPE_LABEL, SALES_STATUSES, SALES_STATUS_LABEL, ONBOARDING_CHECKLIST,
} from "@/lib/crm";

export type HotelCrmValues = {
  name: string; slug: string;
  status: string; accountHealth: string; hotelType: string; salesStatus: string;
  contractSigned: boolean;
  address: string; website: string;
  contactName: string; contactEmail: string; contactPhone: string;
  declaredRoomCount: string;
  leadSource: string;
  lastContactedAt: string; nextFollowUpAt: string; goLiveAt: string;
  churnReason: string; internalNotes: string;
  featureGuestRequestsEnabled: boolean; featureFeedbackEnabled: boolean; featureGuideEnabled: boolean;
  featureBrandingEnabled: boolean; featureStaffTasksEnabled: boolean; featureSupportTicketsEnabled: boolean;
  featureGuestOrderingEnabled: boolean;
  onboardingHotelCreated: boolean; onboardingRoomsAdded: boolean; onboardingStaffAdded: boolean;
  onboardingBrandingUploaded: boolean; onboardingGuideCompleted: boolean; onboardingQrReady: boolean;
  onboardingManagerTrained: boolean; onboardingGoLive: boolean;
};

const FEATURE_FLAG_FIELDS: { key: keyof HotelCrmValues; label: string }[] = [
  { key: "featureGuestRequestsEnabled", label: "Guest requests enabled" },
  { key: "featureFeedbackEnabled", label: "Feedback enabled" },
  { key: "featureGuideEnabled", label: "Guest guide enabled" },
  { key: "featureBrandingEnabled", label: "Branding enabled" },
  { key: "featureStaffTasksEnabled", label: "Staff tasks enabled" },
  { key: "featureSupportTicketsEnabled", label: "Support tickets enabled" },
  { key: "featureGuestOrderingEnabled", label: "Guest ordering enabled" },
];

export default function HotelCrmForm({ hotelId, hotel }: { hotelId: string; hotel: HotelCrmValues }) {
  const router = useRouter();
  const [values, setValues] = useState<HotelCrmValues>(hotel);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof HotelCrmValues>(key: K, value: HotelCrmValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/staff/platform/hotels/${hotelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save changes.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const textField = (key: keyof HotelCrmValues, label: string, type = "text") => (
    <div key={key}>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <input type={type} value={values[key] as string} onChange={(e) => update(key, e.target.value as never)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-6 rounded-xl border border-slate-200 bg-white p-5">
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {saved ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Saved.</p> : null}

      <div className="grid grid-cols-2 gap-4">
        {textField("name", "Hotel name")}
        {textField("slug", "Slug")}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Status</label>
          <select value={values.status} onChange={(e) => update("status", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {HOTEL_STATUSES.map((s) => <option key={s} value={s}>{HOTEL_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Account health</label>
          <select value={values.accountHealth} onChange={(e) => update("accountHealth", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {ACCOUNT_HEALTHS.map((s) => <option key={s} value={s}>{ACCOUNT_HEALTH_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Hotel type</label>
          <select value={values.hotelType} onChange={(e) => update("hotelType", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {HOTEL_TYPES.map((t) => <option key={t} value={t}>{HOTEL_TYPE_LABEL[t]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Sales status</label>
          <select value={values.salesStatus} onChange={(e) => update("salesStatus", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand">
            <option value="">—</option>
            {SALES_STATUSES.map((s) => <option key={s} value={s}>{SALES_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={values.contractSigned} onChange={(e) => update("contractSigned", e.target.checked)} />
        Contract signed
      </label>

      <div className="grid grid-cols-2 gap-4">
        {textField("address", "Address")}
        {textField("website", "Website")}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {textField("contactName", "Main contact name")}
        {textField("contactEmail", "Main contact email", "email")}
        {textField("contactPhone", "Main contact phone")}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {textField("declaredRoomCount", "Declared room count", "number")}
        {textField("leadSource", "Lead source")}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {textField("lastContactedAt", "Last contacted", "date")}
        {textField("nextFollowUpAt", "Next follow-up", "date")}
        {textField("goLiveAt", "Go-live date", "date")}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Cancellation / churn reason</label>
        <textarea value={values.churnReason} onChange={(e) => update("churnReason", e.target.value)} rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Internal notes</label>
        <textarea value={values.internalNotes} onChange={(e) => update("internalNotes", e.target.value)} rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-700">Feature access</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {FEATURE_FLAG_FIELDS.map((f) => (
            <label key={f.key} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={values[f.key] as boolean} onChange={(e) => update(f.key, e.target.checked as never)} />
              {f.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-700">Onboarding checklist</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {ONBOARDING_CHECKLIST.map((item) => (
            <label key={item.key} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={values[item.key as keyof HotelCrmValues] as boolean}
                onChange={(e) => update(item.key as keyof HotelCrmValues, e.target.checked as never)} />
              {item.label}
            </label>
          ))}
        </div>
      </div>

      <button type="submit" disabled={saving}
        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
