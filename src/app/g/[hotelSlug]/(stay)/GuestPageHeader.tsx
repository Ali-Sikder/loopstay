import Link from "next/link";

// Consistent header for inner guest pages: back link + serif title.
export default function GuestPageHeader({
  backHref, backLabel = "Back", title, subtitle,
}: {
  backHref: string; backLabel?: string; title: string; subtitle?: string;
}) {
  return (
    <div>
      <Link
        href={backHref}
        className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-brand hover:underline"
      >
        <span aria-hidden>←</span> {backLabel}
      </Link>
      <h1 className="hg-display mt-1 text-3xl text-ink">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
    </div>
  );
}
