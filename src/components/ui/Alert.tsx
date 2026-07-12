import type { ReactNode } from "react";

type AlertTone = "success" | "error" | "warning" | "info";

const TONE_CLASSES: Record<AlertTone, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  error: "border-red-200 bg-red-50 text-red-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  info: "border-sky-200 bg-sky-50 text-sky-700",
};

export default function Alert({ tone = "info", children }: { tone?: AlertTone; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-[10px] border px-3 py-2 text-sm ${TONE_CLASSES[tone]}`}>
      {children}
    </p>
  );
}
