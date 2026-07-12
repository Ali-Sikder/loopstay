import type { ReactNode } from "react";
import Link from "next/link";

type StatTone = "default" | "amber" | "emerald" | "red" | "sky" | "terracotta";

const TONE_TEXT: Record<StatTone, string> = {
  default: "text-ink", amber: "text-amber-700", emerald: "text-emerald-600",
  red: "text-red-600", sky: "text-sky-700", terracotta: "text-terracotta-600",
};
const TONE_ICON_BG: Record<StatTone, string> = {
  default: "bg-mint text-forest-500", amber: "bg-amber-50 text-amber-700",
  emerald: "bg-emerald-50 text-emerald-600", red: "bg-red-50 text-red-600",
  sky: "bg-sky-50 text-sky-700", terracotta: "bg-terracotta-50 text-terracotta-600",
};

export default function StatCard({
  label, value, description, icon, tone = "default", href,
}: {
  label: string; value: string | number; description?: string; icon?: ReactNode;
  tone?: StatTone; href?: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        {icon ? (
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${TONE_ICON_BG[tone]}`}>{icon}</span>
        ) : null}
      </div>
      <p className={`hg-display mt-2 text-3xl ${TONE_TEXT[tone]}`}>{value}</p>
      {description ? <p className="mt-1 text-xs text-slate-500">{description}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
      >
        {body}
      </Link>
    );
  }
  return <div className="rounded-2xl border border-mist bg-white p-4 shadow-card">{body}</div>;
}
