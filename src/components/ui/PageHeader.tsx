import type { ReactNode } from "react";
import BreadcrumbBack from "./BreadcrumbBack";

export default function PageHeader({
  title, description, action, back, eyebrow,
}: {
  title: string; description?: string; action?: ReactNode; back?: { href: string; label: string }; eyebrow?: string;
}) {
  return (
    <div className="mb-6">
      {back ? <div className="mb-2"><BreadcrumbBack href={back.href} label={back.label} /></div> : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {eyebrow ? <p className="text-xs font-semibold uppercase tracking-wide text-brand">{eyebrow}</p> : null}
          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}
