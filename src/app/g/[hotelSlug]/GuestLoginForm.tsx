"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
      <div>
        <label className="block text-sm font-medium text-slate-700">Room number</label>
        <input value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} autoComplete="off" required
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand" placeholder="e.g. 204" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Access code</label>
        <input value={accessCode} onChange={(e) => setAccessCode(e.target.value.toUpperCase())} autoComplete="off" required
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase tracking-widest outline-none focus:border-brand focus:ring-1 focus:ring-brand" placeholder="XXXXXX" />
      </div>
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <button type="submit" disabled={loading}
        className="w-full rounded-lg bg-brand px-4 py-2.5 font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {loading ? "Signing in…" : "Open my stay"}
      </button>
    </form>
  );
}
