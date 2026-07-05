"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function StaffLogout() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onClick() { setLoading(true); await fetch("/api/staff/logout", { method: "POST" }); router.push("/staff/login"); router.refresh(); }
  return <button onClick={onClick} disabled={loading} className="text-sm font-medium text-slate-500 hover:text-slate-700 disabled:opacity-60">{loading ? "…" : "Sign out"}</button>;
}
