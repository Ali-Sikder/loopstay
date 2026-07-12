type TicketCategory = string;
type TicketPriority = string;
type TicketStatus = string;

export const TICKET_CATEGORIES: TicketCategory[] = [
  "LOGIN", "GUEST_PORTAL", "REQUESTS", "FEEDBACK", "GUIDE", "BRANDING",
  "BILLING", "STAFF_ACCESS", "BUG", "FEATURE_REQUEST", "OTHER",
];
export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  LOGIN: "Login", GUEST_PORTAL: "Guest portal", REQUESTS: "Requests", FEEDBACK: "Feedback",
  GUIDE: "Guide", BRANDING: "Branding", BILLING: "Billing", STAFF_ACCESS: "Staff access",
  BUG: "Bug", FEATURE_REQUEST: "Feature request", OTHER: "Other",
};

export const TICKET_PRIORITIES: TicketPriority[] = ["LOW", "NORMAL", "URGENT"];
export const TICKET_PRIORITY_LABEL: Record<TicketPriority, string> = {
  LOW: "Low", NORMAL: "Normal", URGENT: "Urgent",
};
export const TICKET_PRIORITY_BADGE: Record<TicketPriority, string> = {
  LOW: "bg-slate-100 text-slate-600 border-slate-200",
  NORMAL: "bg-sky-50 text-sky-700 border-sky-200",
  URGENT: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
};

export const TICKET_STATUSES: TicketStatus[] = ["NEW", "IN_PROGRESS", "WAITING_FOR_HOTEL", "RESOLVED", "CLOSED"];
export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  NEW: "New", IN_PROGRESS: "In progress", WAITING_FOR_HOTEL: "Waiting for hotel", RESOLVED: "Resolved", CLOSED: "Closed",
};
export const TICKET_STATUS_BADGE: Record<TicketStatus, string> = {
  NEW: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
  IN_PROGRESS: "bg-sky-50 text-sky-700 border-sky-200",
  WAITING_FOR_HOTEL: "bg-violet-50 text-violet-700 border-violet-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
};
export const TICKET_OPEN_STATUSES: TicketStatus[] = ["NEW", "IN_PROGRESS", "WAITING_FOR_HOTEL"];
