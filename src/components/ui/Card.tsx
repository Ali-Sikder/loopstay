import type { ReactNode } from "react";

export default function Card({
  title, description, action, children, className = "", bodyClassName = "p-5",
}: {
  title?: string; description?: string; action?: ReactNode; children?: ReactNode;
  className?: string; bodyClassName?: string;
}) {
  const hasHeader = !!(title || description || action);
  return (
    <div className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {hasHeader ? (
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            {title ? <h2 className="text-sm font-semibold text-slate-800">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-sm text-slate-500">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
