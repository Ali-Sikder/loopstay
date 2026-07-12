import type { ButtonHTMLAttributes, ReactNode } from "react";
import Spinner from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-white shadow-card hover:bg-forest-600 hover:shadow-lift hover:-translate-y-px active:translate-y-0 active:bg-forest-800",
  secondary:
    "border border-mist bg-white text-forest hover:bg-cream hover:-translate-y-px active:translate-y-0 active:bg-slate-100",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-ink active:bg-slate-200",
  danger:
    "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 active:bg-red-200",
  success:
    "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 active:bg-emerald-200",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "min-h-[44px] px-4 py-2.5 text-sm rounded-[10px]",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className = ""): string {
  return `inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
}

export default function Button({ variant = "primary", size = "md", className = "", loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}
