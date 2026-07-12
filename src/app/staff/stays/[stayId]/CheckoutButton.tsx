"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toast from "@/components/ui/Toast";

export default function CheckoutButton({ stayId }: { stayId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function doCheckout() {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/staff/stays/${stayId}/checkout`, { method: "POST" });
      if (res.ok) {
        setConfirming(false);
        setToast("Guest checked out — portal access ended");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Checkout failed.");
      setConfirming(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setConfirming(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button onClick={() => setConfirming(true)} variant="secondary">Check out guest</Button>
      <ConfirmDialog
        open={confirming}
        title="Check out this guest?"
        description="This ends the stay and immediately expires the guest's portal access. This can't be undone from here."
        confirmLabel="Yes, check out"
        cancelLabel="Not yet"
        loading={loading}
        onConfirm={doCheckout}
        onCancel={() => setConfirming(false)}
      />
      {toast ? <Toast message={toast} onDone={() => setToast(null)} /> : null}
    </div>
  );
}
