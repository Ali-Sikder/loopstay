import type { ReactNode } from "react";

// Shared className for hand-written <input>/<select>/<textarea> elements —
// forms keep their own state/validation logic and just apply this string
// instead of retyping the same Tailwind recipe in every file.
export const inputClass =
  "w-full min-h-[44px] rounded-[10px] border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-slate-400 outline-none transition focus:border-forest-400 focus:ring-2 focus:ring-mint";

// Variant for inputs currently failing validation.
export const inputErrorClass =
  "w-full min-h-[44px] rounded-[10px] border border-red-400 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

export default function FormField({
  label, hint, error, children, htmlFor,
}: {
  label: string; hint?: string; error?: string | null; children: ReactNode; htmlFor?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700">{label}</label>
      <div className="mt-1">{children}</div>
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
