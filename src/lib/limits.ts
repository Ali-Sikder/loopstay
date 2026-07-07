// Room/staff limit convention: a `null` limit (or no subscription row at
// all) means unlimited. A limit of `0` is a real hard cap that blocks
// creation — it is NOT treated as unlimited, so a typo of `0` on a paid
// plan can't accidentally grant unlimited rooms/staff. For a genuine
// unlimited/custom plan, leave the limit field empty (null).

type LimitSubscription = { roomLimit: number | null; staffLimit: number | null } | null;

export function roomsRemaining(sub: LimitSubscription, currentCount: number): number | null {
  if (!sub || sub.roomLimit === null) return null;
  return Math.max(0, sub.roomLimit - currentCount);
}

export function canCreateRoom(sub: LimitSubscription, currentCount: number): boolean {
  if (!sub || sub.roomLimit === null) return true;
  return currentCount < sub.roomLimit;
}

export function staffRemaining(sub: LimitSubscription, currentCount: number): number | null {
  if (!sub || sub.staffLimit === null) return null;
  return Math.max(0, sub.staffLimit - currentCount);
}

export function canCreateStaff(sub: LimitSubscription, currentCount: number): boolean {
  if (!sub || sub.staffLimit === null) return true;
  return currentCount < sub.staffLimit;
}

export const ROOM_LIMIT_REACHED_ERROR = "This hotel has reached its room limit for the current plan.";
export const STAFF_LIMIT_REACHED_ERROR = "This hotel has reached its staff user limit for the current plan.";

// UI helper: warn once usage crosses this fraction of the limit.
export const LIMIT_WARNING_THRESHOLD = 0.9;

export function limitUsageLevel(currentCount: number, limit: number | null): "ok" | "warning" | "over" {
  if (limit === null) return "ok";
  if (currentCount > limit) return "over";
  if (limit > 0 && currentCount / limit >= LIMIT_WARNING_THRESHOLD) return "warning";
  return "ok";
}
