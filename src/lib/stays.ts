import { endOfTodayInDisplayTz, formatInDisplayTz } from "@/lib/dates";

export type StayAccess = "ACTIVE" | "DUE" | "CHECKED_OUT";
export function endOfToday(now: Date = new Date()): Date { return endOfTodayInDisplayTz(now); }
export function stayAccess(status: string, checkOutAt: Date, now: Date = new Date()): StayAccess {
  if (status === "CHECKED_OUT") return "CHECKED_OUT";
  if (checkOutAt <= endOfToday(now)) return "DUE";
  return "ACTIVE";
}
export const ACCESS_LABEL: Record<StayAccess, string> = { ACTIVE: "In-house", DUE: "Due checkout", CHECKED_OUT: "Checked out" };
export const ACCESS_BADGE: Record<StayAccess, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DUE: "bg-amber-50 text-amber-700 border-amber-200",
  CHECKED_OUT: "bg-slate-100 text-slate-600 border-slate-200",
};
export function formatDate(date: Date | null | undefined): string {
  if (!date) return "—";
  return formatInDisplayTz(date, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
