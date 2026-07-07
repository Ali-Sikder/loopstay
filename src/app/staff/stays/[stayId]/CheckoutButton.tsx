"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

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
  if (!confirming) return <Button onClick={() => setConfirming(true)} variant="secondary">Check out guest</Button>;
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-700">Confirm checkout?</p>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="flex gap-3">
        <Button onClick={doCheckout} disabled={loading} variant="secondary">{loading ? "Checking out…" : "Yes, check out"}</Button>
        <Button onClick={() => setConfirming(false)} disabled={loading} variant="ghost">Cancel</Button>
      </div>
    </div>
  );
}
