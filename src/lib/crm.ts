import { formatInDisplayTz } from "./dates";

type HotelStatus = string;
type AccountHealth = string;
type HotelType = string;
type SalesStatus = string;
type CrmNoteType = string;

export const HOTEL_STATUSES: HotelStatus[] = ["LEAD", "ONBOARDING", "ACTIVE", "PAUSED", "CANCELLED"];
export const HOTEL_STATUS_LABEL: Record<HotelStatus, string> = {
  LEAD: "Lead", ONBOARDING: "Onboarding", ACTIVE: "Active", PAUSED: "Paused", CANCELLED: "Cancelled",
};
export const HOTEL_STATUS_BADGE: Record<HotelStatus, string> = {
  LEAD: "bg-slate-100 text-slate-600 border-slate-200",
  ONBOARDING: "bg-sky-50 text-sky-700 border-sky-200",
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PAUSED: "bg-amber-50 text-amber-700 border-amber-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export const ACCOUNT_HEALTHS: AccountHealth[] = ["GOOD", "NEEDS_ATTENTION", "AT_RISK"];
export const ACCOUNT_HEALTH_LABEL: Record<AccountHealth, string> = {
  GOOD: "Good", NEEDS_ATTENTION: "Needs attention", AT_RISK: "At risk",
};
export const ACCOUNT_HEALTH_BADGE: Record<AccountHealth, string> = {
  GOOD: "bg-emerald-50 text-emerald-700 border-emerald-200",
  NEEDS_ATTENTION: "bg-amber-50 text-amber-700 border-amber-200",
  AT_RISK: "bg-red-50 text-red-700 border-red-200",
};

export const HOTEL_TYPES: HotelType[] = ["BOUTIQUE", "MOTEL", "SERVICED_APARTMENT", "GUESTHOUSE", "OTHER"];
export const HOTEL_TYPE_LABEL: Record<HotelType, string> = {
  BOUTIQUE: "Boutique hotel", MOTEL: "Motel", SERVICED_APARTMENT: "Serviced apartment",
  GUESTHOUSE: "Guesthouse", OTHER: "Other",
};

export const SALES_STATUSES: SalesStatus[] = ["LEAD", "DEMO_BOOKED", "PROPOSAL_SENT", "WON", "LOST"];
export const SALES_STATUS_LABEL: Record<SalesStatus, string> = {
  LEAD: "Lead", DEMO_BOOKED: "Demo booked", PROPOSAL_SENT: "Proposal sent", WON: "Won", LOST: "Lost",
};

export const CRM_NOTE_TYPES: CrmNoteType[] = [
  "GENERAL", "SALES", "ONBOARDING", "BILLING", "SUPPORT", "CANCELLATION", "OTHER",
];
export const CRM_NOTE_TYPE_LABEL: Record<CrmNoteType, string> = {
  GENERAL: "General", SALES: "Sales", ONBOARDING: "Onboarding", BILLING: "Billing",
  SUPPORT: "Support", CANCELLATION: "Cancellation", OTHER: "Other",
};

export const ONBOARDING_CHECKLIST: { key: string; label: string }[] = [
  { key: "onboardingHotelCreated", label: "Hotel created" },
  { key: "onboardingRoomsAdded", label: "Rooms added" },
  { key: "onboardingStaffAdded", label: "Staff users added" },
  { key: "onboardingBrandingUploaded", label: "Branding uploaded" },
  { key: "onboardingGuideCompleted", label: "Guest guide completed" },
  { key: "onboardingQrReady", label: "QR code ready" },
  { key: "onboardingManagerTrained", label: "Manager trained" },
  { key: "onboardingGoLive", label: "Go-live completed" },
];

export function formatDate(date: Date): string {
  return formatInDisplayTz(date, { day: "numeric", month: "short", year: "numeric" });
}
