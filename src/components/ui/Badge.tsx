import type { ReactNode } from "react";

export type BadgeTone =
  | "slate" | "sky" | "amber" | "emerald" | "red" | "violet"
  | "navy" | "olive" | "terracotta";

// Harbour Grove status semantics:
//   terracotta = new/urgent · navy = in progress · emerald = resolved ·
//   amber = due soon · red = overdue/error · slate = neutral/closed ·
//   olive = guide/secondary categories.
const TONE_CLASSES: Record<BadgeTone, string> = {
  slate: "bg-slate-100 text-slate-600 border-slate-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  navy: "bg-sky-50 text-sky-700 border-sky-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  red: "bg-red-50 text-red-700 border-red-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  olive: "bg-violet-50 text-violet-700 border-violet-200",
  terracotta: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
};

// `tone` accepts either a named tone or a raw Tailwind className string —
// every existing *_BADGE map in src/lib/*.ts already produces strings like
// "bg-sky-50 text-sky-700 border-sky-200", so those maps can be passed
// straight through as `tone` with zero changes to the lib files.
export default function Badge({ tone = "slate", children, className = "" }: { tone?: BadgeTone | string; children: ReactNode; className?: string }) {
  const toneClass = tone in TONE_CLASSES ? TONE_CLASSES[tone as BadgeTone] : tone;
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClass} ${className}`}>
      {children}
    </span>
  );
}
