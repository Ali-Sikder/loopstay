"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

type HotelContent = {
  name: string;
  brandColor: string;
  secondaryColor: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  wifiInfo: string | null;
  parkingInfo: string | null;
  breakfastInfo: string | null;
  checkoutInfo: string | null;
  emergencyInfo: string | null;
};

const TEXT_FIELDS: { key: keyof HotelContent; label: string; textarea?: boolean }[] = [
  { key: "name", label: "Hotel name" },
  { key: "wifiInfo", label: "Wi-Fi info", textarea: true },
  { key: "parkingInfo", label: "Parking info", textarea: true },
  { key: "breakfastInfo", label: "Breakfast info", textarea: true },
  { key: "checkoutInfo", label: "Checkout info", textarea: true },
  { key: "emergencyInfo", label: "Emergency info", textarea: true },
];

const COLOR_FIELDS: { key: "brandColor" | "secondaryColor"; label: string; fallback: string }[] = [
  { key: "brandColor", label: "Brand color", fallback: "#0f766e" },
  { key: "secondaryColor", label: "Secondary color (optional)", fallback: "#f59e0b" },
];

const IMAGE_FIELDS: { key: "logoUrl" | "coverImageUrl"; kind: "logo" | "cover"; label: string; placeholder: string }[] = [
  { key: "logoUrl", kind: "logo", label: "Logo", placeholder: "https://…" },
  { key: "coverImageUrl", kind: "cover", label: "Cover image", placeholder: "https://…" },
];

export default function ContentForm({ hotel }: { hotel: HotelContent }) {
  const router = useRouter();
  const [values, setValues] = useState<HotelContent>(hotel);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "cover" | null>(null);

  function update(key: keyof HotelContent, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  async function onUpload(kind: "logo" | "cover", key: "logoUrl" | "coverImageUrl", file: File) {
    setUploading(kind);
    setError(null);
    try {
      const form = new FormData();
      form.set("kind", kind);
      form.set("file", file);
      const res = await fetch("/api/staff/content/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not upload the image.");
        return;
      }
      update(key, data.url);
      router.refresh();
    } catch {
      setError("Something went wrong uploading the image.");
    } finally {
      setUploading(null);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/staff/content", {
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

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-4">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {saved ? <Alert tone="success">Saved.</Alert> : null}

        {TEXT_FIELDS.map((f) => (
          <FormField key={f.key} label={f.label}>
            {f.textarea ? (
              <textarea value={values[f.key] ?? ""} onChange={(e) => update(f.key, e.target.value)} rows={2} className={inputClass} />
            ) : (
              <input value={values[f.key] ?? ""} onChange={(e) => update(f.key, e.target.value)} className={inputClass} />
            )}
          </FormField>
        ))}

        <div className="grid grid-cols-2 gap-4">
          {COLOR_FIELDS.map((f) => (
            <FormField key={f.key} label={f.label}>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={values[f.key] || f.fallback}
                  onChange={(e) => update(f.key, e.target.value)}
                  className="h-9 w-10 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                />
                <input value={values[f.key] ?? ""} onChange={(e) => update(f.key, e.target.value)} placeholder={f.fallback} className={inputClass} />
              </div>
            </FormField>
          ))}
        </div>

        {IMAGE_FIELDS.map((f) => (
          <FormField key={f.key} label={f.label}>
            <div className="flex items-center gap-3">
              {values[f.key] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={values[f.key] ?? undefined}
                  alt=""
                  className={f.kind === "logo" ? "h-10 w-10 rounded object-contain" : "h-10 w-16 rounded object-cover"}
                />
              ) : null}
              <input value={values[f.key] ?? ""} onChange={(e) => update(f.key, e.target.value)} placeholder={f.placeholder} className={inputClass} />
            </div>
            <div className="mt-2">
              <input
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                disabled={uploading === f.kind}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) onUpload(f.kind, f.key, file);
                }}
                className="text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
              />
              {uploading === f.kind ? <span className="ml-2 text-xs text-slate-400">Uploading…</span> : null}
            </div>
          </FormField>
        ))}

        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </Card>
  );
}
