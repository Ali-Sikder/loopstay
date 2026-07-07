"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function NewGuideItemForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/staff/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, body, published }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.id) {
        setTitle(""); setBody(""); setPublished(false); setOpen(false);
        router.refresh();
        return;
      }
      setError(data.error || "Could not create guide item.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return <Button onClick={() => setOpen(true)} className="w-full">+ New guide item</Button>;
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Title">
            <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass} />
          </FormField>
          <FormField label="Category">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {GUIDE_CATEGORIES.map((c) => <option key={c} value={c}>{GUIDE_CATEGORY_LABEL[c]}</option>)}
            </select>
          </FormField>
        </div>
        <FormField label="Body">
          <textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={3} className={inputClass} />
        </FormField>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Publish immediately
        </label>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} className="flex-1">{loading ? "Saving…" : "Create item"}</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
