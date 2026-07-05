"use client";
import { useState } from "react";
type Result = { accessCode: string; roomNumber: string; guestName: string; checkOutAt: string; returning: boolean; hotelSlug: string };
export default function CheckinForm({ hotelSlug, rooms }: { hotelSlug: string; rooms: string[] }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState("");
  const [roomNumber, setRoomNumber] = useState(rooms[0] ?? ""); const [nights, setNights] = useState(1);
  const [error, setError] = useState<string | null>(null); const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setLoading(true); setResult(null);
    try {
      const res = await fetch("/api/staff/checkin", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, roomNumber, nights }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setResult(data as Result); setName(""); setEmail(""); setPhone(""); }
      else setError(data.error || "Check-in failed.");
    } catch { setError("Something went wrong. Please try again."); } finally { setLoading(false); }
  }
  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="text-sm font-medium text-emerald-800">{result.returning ? "Returning guest checked in" : "Guest checked in"}</p>
        <p className="mt-1 text-sm text-emerald-700">{result.guestName} · Room {result.roomNumber}</p>
        <div className="mt-4 rounded-xl bg-white p-4 text-center">
          <p className="text-xs uppercase tracking-wide text-slate-400">Access code</p>
          <p className="mt-1 font-mono text-3xl font-semibold tracking-[0.3em]">{result.accessCode}</p>
          <p className="mt-2 text-xs text-slate-500">Read this to the guest. It is shown once and stored only as a hash.</p>
        </div>
        <p className="mt-4 text-xs text-slate-500">Guest entry: <span className="font-mono">/g/{result.hotelSlug}</span> → room number + this code.</p>
        <button onClick={() => setResult(null)} className="mt-4 w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90">Check in another guest</button>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div><label className="block text-sm font-medium text-slate-700">Guest name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="block text-sm font-medium text-slate-700">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="optional"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand" /></div>
        <div><label className="block text-sm font-medium text-slate-700">Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="optional"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="block text-sm font-medium text-slate-700">Room</label>
          {rooms.length > 0 ? (
            <select value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand">
              {rooms.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          ) : (
            <input value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand" />
          )}</div>
        <div><label className="block text-sm font-medium text-slate-700">Nights</label>
          <input type="number" min={1} max={60} value={nights} onChange={(e) => setNights(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand" /></div>
      </div>
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <button type="submit" disabled={loading}
        className="w-full rounded-lg bg-brand px-4 py-2.5 font-medium text-white transition hover:opacity-90 disabled:opacity-60">
        {loading ? "Creating stay…" : "Create stay & generate code"}
      </button>
    </form>
  );
}
