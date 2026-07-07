import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { sign, unsign } from "./crypto";
type Role = string;
type RequestType = string;

export const STAFF_COOKIE = "loomstay_staff";

type StaffSession = { id: string; name: string; role: Role; hotelId: string };

export function setStaffSession(staffUserId: string) {
  cookies().set(STAFF_COOKIE, sign(staffUserId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 60 * 60 * 12,
  });
}
export async function getStaffSession(): Promise<StaffSession | null> {
  const staffId = unsign(cookies().get(STAFF_COOKIE)?.value);
  if (!staffId) return null;
  const staff = await prisma.staffUser.findUnique({ where: { id: staffId } });
  if (!staff || !staff.active) return null;
  return { id: staff.id, name: staff.name, role: staff.role, hotelId: staff.hotelId };
}
export function clearStaffSession() { cookies().delete(STAFF_COOKIE); }

export const CHECKIN_ROLES: Role[] = ["RECEPTION", "MANAGER", "PLATFORM_ADMIN"];
export function canCheckIn(role: Role): boolean { return CHECKIN_ROLES.includes(role); }

export const STAYS_ROLES: Role[] = ["RECEPTION", "MANAGER", "PLATFORM_ADMIN"];
export function canViewStays(role: Role): boolean { return STAYS_ROLES.includes(role); }

// ── Stage 3: request access ────────────────────────────────────
export const REQUEST_ROLES: Role[] = [
  "RECEPTION", "HOUSEKEEPING", "MAINTENANCE", "MANAGER", "PLATFORM_ADMIN",
];
export function canViewRequests(role: Role): boolean { return REQUEST_ROLES.includes(role); }

/**
 * Which request types a role may see/act on.
 * null = all types (reception / manager / platform admin).
 */
export function visibleRequestTypes(role: Role): RequestType[] | null {
  switch (role) {
    case "MANAGER":
    case "PLATFORM_ADMIN":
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
export const CONTENT_VIEW_ROLES: Role[] = ["RECEPTION", "MANAGER", "CONTENT_ADMIN", "PLATFORM_ADMIN"];
export const CONTENT_EDIT_ROLES: Role[] = ["MANAGER", "CONTENT_ADMIN", "PLATFORM_ADMIN"];
export function canViewContent(role: Role): boolean { return CONTENT_VIEW_ROLES.includes(role); }
export function canEditContent(role: Role): boolean { return CONTENT_EDIT_ROLES.includes(role); }

// ── Stage 6: feedback access ────────────────────────────────────
export const FEEDBACK_ROLES: Role[] = ["MANAGER", "RECEPTION", "PLATFORM_ADMIN"];
export function canViewFeedback(role: Role): boolean { return FEEDBACK_ROLES.includes(role); }

// ── Stage 10: platform CRM access ────────────────────────────────
export function canAccessPlatform(role: Role): boolean { return role === "PLATFORM_ADMIN"; }

// ── Stage 12: guest ordering access ──────────────────────────────
export const ORDER_ROLES: Role[] = [
  "MANAGER", "RECEPTION", "PLATFORM_ADMIN", "RESTAURANT", "HOUSEKEEPING", "MAINTENANCE",
];
export function canViewOrders(role: Role): boolean { return ORDER_ROLES.includes(role); }

/**
 * Which order-item departments a role may see/act on.
 * null = all departments (reception / manager / platform admin).
 */
export function visibleOrderDepartments(role: Role): string[] | null {
  switch (role) {
    case "MANAGER":
    case "PLATFORM_ADMIN":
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
