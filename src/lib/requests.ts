import { formatInDisplayTz } from "./dates";

type RequestType = string;
type RequestPriority = string;
type RequestStatus = string;

export const REQUEST_TYPES: RequestType[] = [
  "HOUSEKEEPING", "MAINTENANCE", "RECEPTION", "AMENITIES", "LATE_CHECKOUT", "COMPLAINT", "OTHER",
];
export const REQUEST_PRIORITIES: RequestPriority[] = ["LOW", "NORMAL", "URGENT"];
export const REQUEST_STATUSES: RequestStatus[] = ["NEW", "IN_PROGRESS", "COMPLETED", "CLOSED"];
export const REQUEST_OPEN_STATUSES: RequestStatus[] = ["NEW", "IN_PROGRESS"];

export const TYPE_LABEL: Record<RequestType, string> = {
  HOUSEKEEPING: "Housekeeping",
  MAINTENANCE: "Maintenance",
  RECEPTION: "Reception",
  AMENITIES: "Amenities",
  LATE_CHECKOUT: "Late checkout",
  COMPLAINT: "Complaint",
  OTHER: "Other",
};

export const PRIORITY_LABEL: Record<RequestPriority, string> = {
  LOW: "Low", NORMAL: "Normal", URGENT: "Urgent",
};
export const PRIORITY_BADGE: Record<RequestPriority, string> = {
  LOW: "bg-slate-50 text-slate-500 border-slate-200",
  NORMAL: "bg-slate-100 text-slate-600 border-slate-200",
  URGENT: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
};

export const STATUS_LABEL: Record<RequestStatus, string> = {
  NEW: "New", IN_PROGRESS: "In progress", COMPLETED: "Completed", CLOSED: "Closed",
};
export const STATUS_BADGE: Record<RequestStatus, string> = {
  NEW: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
  IN_PROGRESS: "bg-sky-50 text-sky-700 border-sky-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
};

export function formatDateTime(date: Date): string {
  return formatInDisplayTz(date, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
