import type { ReactNode } from "react";

// Shared className for hand-written <input>/<select>/<textarea> elements —
// forms keep their own state/validation logic and just apply this string
// instead of retyping the same Tailwind recipe in every file.
export const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand";

export default function FormField({
  label, hint, children, htmlFor,
}: {
  label: string; hint?: string; children: ReactNode; htmlFor?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="mt-1">{children}</div>
      {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}
