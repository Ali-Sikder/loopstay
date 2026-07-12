"use client";

import { useEffect, useRef, useState } from "react";

// A copy button that actually copies and confirms success.
export default function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  className = "",
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-live="polite"
      className={`min-h-[44px] shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition ${
        state === "copied"
          ? "bg-emerald-50 text-emerald-700"
          : state === "failed"
            ? "bg-red-50 text-red-700"
            : "bg-mint text-forest hover:bg-emerald-100"
      } ${className}`}
    >
      {state === "copied" ? copiedLabel : state === "failed" ? "Copy failed" : label}
    </button>
  );
}
