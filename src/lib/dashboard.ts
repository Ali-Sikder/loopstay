import { prisma } from "./prisma";
import { stayAccess } from "./stays";
import { NEEDS_ATTENTION_STATUSES } from "./feedback";

type RequestType = string;

export type DueCheckoutRow = { id: string; guestName: string; roomNumber: string; checkOutAt: Date };

export async function getDueCheckouts(hotelId: string) {
  const stays = await prisma.stay.findMany({
    where: { hotelId, status: "ACTIVE" },
    include: { guestProfile: true, room: true },
    orderBy: { checkOutAt: "asc" },
  });
  const now = new Date();
  const due: DueCheckoutRow[] = [];
  let inHouseCount = 0;
  for (const s of stays) {
    const access = stayAccess(s.status, s.checkOutAt, now);
    if (access === "DUE") due.push({ id: s.id, guestName: s.guestProfile.name, roomNumber: s.room.number, checkOutAt: s.checkOutAt });
    else if (access === "ACTIVE") inHouseCount += 1;
  }
  return { due, inHouseCount };
}

export type OpenRequestsSnapshot = {
  total: number;
  byPriority: Record<string, number>;
  awaitingReplyCount: number;
  oldestOpenAt: Date | null;
};

export async function getOpenRequestsSnapshot(hotelId: string, allowedTypes: RequestType[] | null): Promise<OpenRequestsSnapshot> {
  const requests = await prisma.guestRequest.findMany({
    where: {
      hotelId,
      status: { in: ["NEW", "IN_PROGRESS"] },
      ...(allowedTypes ? { type: { in: allowedTypes } } : {}),
    },
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  const byPriority: Record<string, number> = { LOW: 0, NORMAL: 0, URGENT: 0 };
  let awaitingReplyCount = 0;
  let oldestOpenAt: Date | null = null;
  for (const r of requests) {
    byPriority[r.priority] = (byPriority[r.priority] ?? 0) + 1;
    if (r.messages[0]?.author === "GUEST") awaitingReplyCount += 1;
    if (!oldestOpenAt || r.createdAt < oldestOpenAt) oldestOpenAt = r.createdAt;
  }
  return { total: requests.length, byPriority, awaitingReplyCount, oldestOpenAt };
}

export async function getFeedbackNeedsAttentionCount(hotelId: string): Promise<number> {
  return prisma.guestFeedback.count({
    where: { hotelId, status: { in: NEEDS_ATTENTION_STATUSES } },
  });
}

export function formatAge(date: Date, now: Date = new Date()): string {
  const mins = Math.max(0, Math.round((now.getTime() - date.getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}
