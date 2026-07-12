type FeedbackCategory = string;
type FeedbackStatus = string;

export const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  "GENERAL", "CLEANLINESS", "MAINTENANCE", "NOISE", "STAFF", "ROOM", "OTHER",
];
export const FEEDBACK_STATUSES: FeedbackStatus[] = ["NEW", "ACKNOWLEDGED", "RESOLVED", "CLOSED"];

export const CATEGORY_LABEL: Record<FeedbackCategory, string> = {
  GENERAL: "General",
  CLEANLINESS: "Cleanliness",
  MAINTENANCE: "Maintenance",
  NOISE: "Noise",
  STAFF: "Staff",
  ROOM: "Room",
  OTHER: "Other",
};

export const FEEDBACK_STATUS_LABEL: Record<FeedbackStatus, string> = {
  NEW: "New", ACKNOWLEDGED: "Acknowledged", RESOLVED: "Resolved", CLOSED: "Closed",
};
export const FEEDBACK_STATUS_BADGE: Record<FeedbackStatus, string> = {
  NEW: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
  ACKNOWLEDGED: "bg-sky-50 text-sky-700 border-sky-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
};

// Feedback still open enough to require staff attention.
export const NEEDS_ATTENTION_STATUSES: FeedbackStatus[] = ["NEW", "ACKNOWLEDGED"];
export function needsAttention(status: FeedbackStatus): boolean {
  return NEEDS_ATTENTION_STATUSES.includes(status);
}

export function ratingStars(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(Math.max(0, 5 - rating));
}
