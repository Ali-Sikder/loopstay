// Pure role/permission checks — no cookies, no prisma, safe to import from
// client components. staff-session.ts re-exports everything here so every
// existing `import { canX } from "@/lib/staff-session"` keeps working.
type Role = string;
type RequestType = string;

export const CHECKIN_ROLES: Role[] = ["RECEPTION", "MANAGER"];
export function canCheckIn(role: Role): boolean { return CHECKIN_ROLES.includes(role); }

export const STAYS_ROLES: Role[] = ["RECEPTION", "MANAGER"];
export function canViewStays(role: Role): boolean { return STAYS_ROLES.includes(role); }

// ── Stage 3: request access ────────────────────────────────────
export const REQUEST_ROLES: Role[] = [
  "RECEPTION", "HOUSEKEEPING", "MAINTENANCE", "MANAGER",
];
export function canViewRequests(role: Role): boolean { return REQUEST_ROLES.includes(role); }

/**
 * Which request types a role may see/act on.
 * null = all types (reception / manager).
 */
export function visibleRequestTypes(role: Role): RequestType[] | null {
  switch (role) {
    case "MANAGER":
    case "RECEPTION":
      return null;
    case "HOUSEKEEPING":
      return ["HOUSEKEEPING", "AMENITIES"];
    case "MAINTENANCE":
      return ["MAINTENANCE"];
    default:
      return [];
  }
}
export function canActOnRequest(role: Role, type: RequestType): boolean {
  const allowed = visibleRequestTypes(role);
  return allowed === null || allowed.includes(type);
}

// ── Stage 5: hotel content access ──────────────────────────────
export const CONTENT_VIEW_ROLES: Role[] = ["RECEPTION", "MANAGER", "CONTENT_ADMIN"];
export const CONTENT_EDIT_ROLES: Role[] = ["MANAGER", "CONTENT_ADMIN"];
export function canViewContent(role: Role): boolean { return CONTENT_VIEW_ROLES.includes(role); }
export function canEditContent(role: Role): boolean { return CONTENT_EDIT_ROLES.includes(role); }

// ── Stage 6: feedback access ────────────────────────────────────
export const FEEDBACK_ROLES: Role[] = ["MANAGER", "RECEPTION"];
export function canViewFeedback(role: Role): boolean { return FEEDBACK_ROLES.includes(role); }

// ── Stage 12: guest ordering access ──────────────────────────────
export const ORDER_ROLES: Role[] = [
  "MANAGER", "RECEPTION", "RESTAURANT", "HOUSEKEEPING", "MAINTENANCE",
];
export function canViewOrders(role: Role): boolean { return ORDER_ROLES.includes(role); }

/**
 * Which order-item departments a role may see/act on.
 * null = all departments (reception / manager).
 */
export function visibleOrderDepartments(role: Role): string[] | null {
  switch (role) {
    case "MANAGER":
    case "RECEPTION":
      return null;
    case "RESTAURANT":
      return ["RESTAURANT"];
    case "HOUSEKEEPING":
      return ["HOUSEKEEPING"];
    case "MAINTENANCE":
      return ["MAINTENANCE"];
    default:
      return [];
  }
}
export function canActOnOrder(role: Role, lineDepartments: string[]): boolean {
  const allowed = visibleOrderDepartments(role);
  return allowed === null || lineDepartments.some((d) => allowed.includes(d));
}
