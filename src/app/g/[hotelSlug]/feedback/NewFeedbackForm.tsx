"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FEEDBACK_CATEGORIES, CATEGORY_LABEL } from "@/lib/feedback";
import Card from "@/components/ui/Card";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function NewFeedbackForm({ hotelSlug, startOpen }: { hotelSlug: string; startOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<string>("GENERAL");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/guest/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, category, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.id) {
        setMessage("");
        router.push(`/g/${hotelSlug}/feedback/${data.id}`);
        router.refresh();
        return;
      }
      setError(data.error || "Could not send feedback.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return <Button onClick={() => setOpen(true)} className="w-full">+ Share feedback</Button>;
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        <FormField label="Rating">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className={`text-2xl leading-none ${n <= rating ? "text-amber-500" : "text-slate-300"}`}
              >
                ★
              </button>
            ))}
          </div>
        </FormField>
        <FormField label="Category">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            {FEEDBACK_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </FormField>
        <FormField label="Message">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={3}
            placeholder="Tell us about your stay…"
            className={inputClass}
          />
        </FormField>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} className="flex-1">{loading ? "Sending…" : "Send feedback"}</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
