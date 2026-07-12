"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function StaffLogout() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onClick() { setLoading(true); await fetch("/api/staff/logout", { method: "POST" }); router.push("/staff/login"); router.refresh(); }
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="min-h-[44px] rounded-lg px-3 text-sm font-semibold text-slate-500 transition hover:bg-cream hover:text-ink disabled:opacity-60"
    >
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
