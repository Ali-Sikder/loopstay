import type { ReactNode } from "react";

type StatTone = "default" | "amber" | "emerald" | "red" | "sky";

const TONE_TEXT: Record<StatTone, string> = {
  default: "text-slate-900", amber: "text-amber-600", emerald: "text-emerald-600", red: "text-red-600", sky: "text-sky-600",
};
const TONE_ICON_BG: Record<StatTone, string> = {
  default: "bg-slate-100 text-slate-500", amber: "bg-amber-50 text-amber-600", emerald: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-600", sky: "bg-sky-50 text-sky-600",
};

export default function StatCard({
  label, value, description, icon, tone = "default",
}: {
  label: string; value: string | number; description?: string; icon?: ReactNode; tone?: StatTone;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        {icon ? (
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${TONE_ICON_BG[tone]}`}>{icon}</span>
        ) : null}
      </div>
      <p className={`mt-2 text-2xl font-semibold ${TONE_TEXT[tone]}`}>{value}</p>
      {description ? <p className="mt-1 text-xs text-slate-500">{description}</p> : null}
    </div>
  );
}
