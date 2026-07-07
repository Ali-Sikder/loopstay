"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";

export default function LogoutButton({ hotelSlug }: { hotelSlug: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onClick() {
    setLoading(true);
    await fetch("/api/guest/logout", { method: "POST" });
    router.push(`/g/${hotelSlug}`); router.refresh();
  }
  return (
    <Button onClick={onClick} disabled={loading} variant="secondary" className="w-full">
      {loading ? "Signing out…" : "Sign out"}
    </Button>
  );
}
