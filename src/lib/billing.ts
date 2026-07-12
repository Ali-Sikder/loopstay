type InvoiceStatus = string;
type PaymentMethodNote = string;
type BillingQueryCategory = string;
type BillingQueryStatus = string;
type BillingQueryPriority = string;

export const INVOICE_STATUSES: InvoiceStatus[] = ["DRAFT", "SENT", "PAID", "OVERDUE", "CANCELLED"];
export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  DRAFT: "Draft", SENT: "Sent", PAID: "Paid", OVERDUE: "Overdue", CANCELLED: "Cancelled",
};
export const INVOICE_STATUS_BADGE: Record<InvoiceStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-600 border-slate-200",
  SENT: "bg-sky-50 text-sky-700 border-sky-200",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OVERDUE: "bg-red-50 text-red-700 border-red-200",
  CANCELLED: "bg-slate-100 text-slate-500 border-slate-200",
};

export const PAYMENT_METHOD_NOTES: PaymentMethodNote[] = ["BANK_TRANSFER", "MANUAL", "CARD_LATER", "OTHER"];
export const PAYMENT_METHOD_NOTE_LABEL: Record<PaymentMethodNote, string> = {
  BANK_TRANSFER: "Bank transfer", MANUAL: "Manual", CARD_LATER: "Card (later)", OTHER: "Other",
};

export const BILLING_QUERY_CATEGORIES: BillingQueryCategory[] = [
  "INVOICE_ISSUE", "PAYMENT_FAILED", "EXTENSION_REQUEST", "WRONG_AMOUNT", "REFUND_REQUEST", "PLAN_CHANGE", "OTHER",
];
export const BILLING_QUERY_CATEGORY_LABEL: Record<BillingQueryCategory, string> = {
  INVOICE_ISSUE: "Invoice issue", PAYMENT_FAILED: "Payment failed", EXTENSION_REQUEST: "Extension request",
  WRONG_AMOUNT: "Wrong amount", REFUND_REQUEST: "Refund request", PLAN_CHANGE: "Plan change", OTHER: "Other",
};

export const BILLING_QUERY_STATUSES: BillingQueryStatus[] = [
  "NEW", "IN_PROGRESS", "WAITING_FOR_HOTEL", "RESOLVED", "CLOSED",
];
export const BILLING_QUERY_STATUS_LABEL: Record<BillingQueryStatus, string> = {
  NEW: "New", IN_PROGRESS: "In progress", WAITING_FOR_HOTEL: "Waiting for hotel", RESOLVED: "Resolved", CLOSED: "Closed",
};
export const BILLING_QUERY_STATUS_BADGE: Record<BillingQueryStatus, string> = {
  NEW: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
  IN_PROGRESS: "bg-sky-50 text-sky-700 border-sky-200",
  WAITING_FOR_HOTEL: "bg-violet-50 text-violet-700 border-violet-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
};
export const BILLING_QUERY_OPEN_STATUSES: BillingQueryStatus[] = ["NEW", "IN_PROGRESS", "WAITING_FOR_HOTEL"];

export const BILLING_QUERY_PRIORITIES: BillingQueryPriority[] = ["LOW", "NORMAL", "URGENT"];
export const BILLING_QUERY_PRIORITY_LABEL: Record<BillingQueryPriority, string> = {
  LOW: "Low", NORMAL: "Normal", URGENT: "Urgent",
};

export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency }).format(amount);
}
