import { REQUEST_OPEN_STATUSES } from "./requests";
import { NEEDS_ATTENTION_STATUSES as FEEDBACK_OPEN_STATUSES } from "./feedback";

type Role = string;

export const ASSIGN_ROLES: Role[] = ["MANAGER", "RECEPTION", "PLATFORM_ADMIN"];
export function canAssign(role: Role): boolean { return ASSIGN_ROLES.includes(role); }

export const DEPARTMENTS: string[] = ["HOUSEKEEPING", "MAINTENANCE", "RECEPTION", "MANAGEMENT", "OTHER"];
export const DEPARTMENT_LABEL: Record<string, string> = {
  HOUSEKEEPING: "Housekeeping",
  MAINTENANCE: "Maintenance",
  RECEPTION: "Reception",
  MANAGEMENT: "Management",
  OTHER: "Other",
};

export const DUE_SOON_HOURS = 3;

export function isRequestOpen(status: string): boolean { return REQUEST_OPEN_STATUSES.includes(status); }
export function isFeedbackOpen(status: string): boolean { return FEEDBACK_OPEN_STATUSES.includes(status); }

export function isOverdue(dueAt: Date | null, open: boolean, now: Date = new Date()): boolean {
  return open && !!dueAt && dueAt.getTime() < now.getTime();
}

export function isDueSoon(dueAt: Date | null, open: boolean, now: Date = new Date()): boolean {
  if (!open || !dueAt) return false;
  const diffMs = dueAt.getTime() - now.getTime();
  return diffMs >= 0 && diffMs <= DUE_SOON_HOURS * 60 * 60 * 1000;
}

export function formatDueAt(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(date);
}

// Local-time value for an <input type="datetime-local">.
export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
