type PlanName = string;
type BillingCycle = string;
type SubscriptionStatus = string;

export const PLAN_NAMES: PlanName[] = ["STARTER", "GROWTH", "PREMIUM", "ENTERPRISE"];
export const PLAN_NAME_LABEL: Record<PlanName, string> = {
  STARTER: "Starter", GROWTH: "Growth", PREMIUM: "Premium", ENTERPRISE: "Enterprise",
};

export const BILLING_CYCLES: BillingCycle[] = ["MONTHLY", "YEARLY"];
export const BILLING_CYCLE_LABEL: Record<BillingCycle, string> = {
  MONTHLY: "Monthly", YEARLY: "Yearly",
};

export const SUBSCRIPTION_STATUSES: SubscriptionStatus[] = ["TRIAL", "ACTIVE", "OVERDUE", "PAUSED", "CANCELLED"];
export const SUBSCRIPTION_STATUS_LABEL: Record<SubscriptionStatus, string> = {
  TRIAL: "Trial", ACTIVE: "Active", OVERDUE: "Overdue", PAUSED: "Paused", CANCELLED: "Cancelled",
};
export const SUBSCRIPTION_STATUS_BADGE: Record<SubscriptionStatus, string> = {
  TRIAL: "bg-sky-50 text-sky-700 border-sky-200",
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OVERDUE: "bg-red-50 text-red-700 border-red-200",
  PAUSED: "bg-amber-50 text-amber-700 border-amber-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};
