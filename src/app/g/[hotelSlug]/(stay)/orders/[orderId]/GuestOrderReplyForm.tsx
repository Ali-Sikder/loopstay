"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { inputClass, inputErrorClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function GuestOrderReplyForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!message.trim()) {
      setFieldError("Please write a message first.");
      return;
    }
    setFieldError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/guest/orders/${orderId}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (res.ok) {
        setMessage("");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not send message.");
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <label htmlFor="order-reply" className="sr-only">Message about your order</label>
      <textarea
        id="order-reply"
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
          if (fieldError && e.target.value.trim()) setFieldError(null);
        }}
        rows={2}
        placeholder="Add a message…"
        className={fieldError ? inputErrorClass : inputClass}
        aria-invalid={!!fieldError}
      />
      {fieldError ? <p className="text-xs font-medium text-red-600" role="alert">{fieldError}</p> : null}
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button type="submit" loading={loading} className="w-full">
        {loading ? "Sending…" : "Send"}
      </Button>
    </form>
  );
}
