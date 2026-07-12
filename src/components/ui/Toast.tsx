"use client";

import { useEffect, useState } from "react";
import { CheckIcon, XIcon } from "./Icon";

// Polished confirmation toast, styled after the marketing site's demo toast.
// Render conditionally: {toast ? <Toast message={toast} onDone={...} /> : null}
export default function Toast({
  message,
  tone = "success",
  onDone,
  duration = 3500,
}: {
  message: string;
  tone?: "success" | "error";
  onDone: () => void;
  duration?: number;
}) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hide = setTimeout(() => setLeaving(true), duration);
    const done = setTimeout(onDone, duration + 200);
    return () => {
      clearTimeout(hide);
      clearTimeout(done);
    };
  }, [duration, onDone]);

  return (
    <div
      role="status"
      className={`fixed bottom-6 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lift transition-all duration-200 sm:right-6 ${
        tone === "success" ? "bg-forest" : "bg-red-600"
      } ${leaving ? "translate-y-2 opacity-0" : "translate-y-0 opacity-100"}`}
    >
      <span className={tone === "success" ? "text-mint" : "text-red-100"} aria-hidden>
        <CheckIcon width={16} height={16} />
      </span>
      <span>{message}</span>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => {
          setLeaving(true);
          setTimeout(onDone, 200);
        }}
        className="ml-1 rounded p-0.5 text-white/60 hover:text-white"
      >
        <XIcon width={14} height={14} />
      </button>
    </div>
  );
}
