"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function CheckoutButton({ stayId }: { stayId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function doCheckout() {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/staff/stays/${stayId}/checkout`, { method: "POST" });
      if (res.ok) { router.refresh(); return; }
      const data = await res.json().catch(() => ({})); setError(data.error || "Checkout failed.");
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); setConfirming(false); }
  }
  if (!confirming) return <button onClick={() => setConfirming(true)} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800">Check out guest</button>;
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-700">Confirm checkout?</p>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="flex gap-3">
        <button onClick={doCheckout} disabled={loading} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60">{loading ? "Checking out…" : "Yes, check out"}</button>
        <button onClick={() => setConfirming(false)} disabled={loading} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60">Cancel</button>
      </div>
    </div>
  );
}
