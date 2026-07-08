"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function PlatformLogout() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onClick() { setLoading(true); await fetch("/api/platform/logout", { method: "POST" }); router.push("/platform/login"); router.refresh(); }
  return <button onClick={onClick} disabled={loading} className="font-medium text-slate-300 hover:text-white disabled:opacity-60">{loading ? "…" : "Sign out"}</button>;
}
