"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function GuestLoginForm({ hotelSlug }: { hotelSlug: string }) {
  const router = useRouter();
  const [roomNumber, setRoomNumber] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setLoading(true);
    try {
      const res = await fetch("/api/guest/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelSlug, roomNumber, accessCode }),
      });
      if (res.ok) { router.push(`/g/${hotelSlug}/portal`); router.refresh(); return; }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not sign in. Please check your details.");
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField label="Room number">
        <input value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} autoComplete="off" required
          className={inputClass} placeholder="e.g. 204" />
      </FormField>
      <FormField label="Access code">
        <input value={accessCode} onChange={(e) => setAccessCode(e.target.value.toUpperCase())} autoComplete="off" required
          className={`${inputClass} font-mono uppercase tracking-widest`} placeholder="XXXXXX" />
      </FormField>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button type="submit" disabled={loading} className="w-full">{loading ? "Signing in…" : "Open my stay"}</Button>
    </form>
  );
}
