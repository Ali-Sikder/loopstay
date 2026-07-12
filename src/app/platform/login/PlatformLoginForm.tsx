"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FormField, { inputClass } from "@/components/ui/FormField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

export default function PlatformLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setLoading(true);
    try {
      const res = await fetch("/api/platform/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) { router.push("/platform"); router.refresh(); return; }
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Sign in failed.");
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField label="Email" htmlFor="platform-email">
        <input id="platform-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
          autoComplete="email" className={inputClass} />
      </FormField>
      <FormField label="Password" htmlFor="platform-password">
        <input id="platform-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
          autoComplete="current-password" className={inputClass} />
      </FormField>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button type="submit" loading={loading} className="w-full">
        {loading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
