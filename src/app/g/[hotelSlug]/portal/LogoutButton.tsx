"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function LogoutButton({ hotelSlug }: { hotelSlug: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onClick() {
    setLoading(true);
    await fetch("/api/guest/logout", { method: "POST" });
    router.push(`/g/${hotelSlug}`); router.refresh();
  }
  return (
    <button onClick={onClick} disabled={loading}
      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60">
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
