"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function GuideItemForm({
  itemId,
  item,
}: {
  itemId: string;
  item: { title: string; category: string; body: string; published: boolean };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(item.title);
  const [category, setCategory] = useState(item.category);
  const [body, setBody] = useState(item.body);
  const [published, setPublished] = useState(item.published);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch(`/api/staff/guide/${itemId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, body, published }),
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

        <FormField label="Title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass} />
        </FormField>
        <FormField label="Category">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            {GUIDE_CATEGORIES.map((c) => <option key={c} value={c}>{GUIDE_CATEGORY_LABEL[c]}</option>)}
          </select>
        </FormField>
        <FormField label="Body">
          <textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={5} className={inputClass} />
        </FormField>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Published (visible to guests)
        </label>

        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </Card>
  );
}
