import { prisma } from "./prisma";
import { getFeedbackNeedsAttentionCount, getHotelOverdueCount, getOpenOrderCount, getOpenRequestsSnapshot } from "./dashboard";
import { TICKET_OPEN_STATUSES } from "./tickets";

export type HotelUsage = {
  roomCount: number;
  staffCount: number;
  activeStayCount: number;
  openRequestCount: number;
  openFeedbackCount: number;
  overdueTaskCount: number;
  openTicketCount: number;
  openOrderCount: number;
  menuItemCount: number;
  lastActivityAt: Date | null;
};

export async function getHotelUsage(hotelId: string): Promise<HotelUsage> {
  const [roomCount, staffCount, activeStayCount, requestSnapshot, openFeedbackCount, overdueTaskCount, openTicketCount, openOrderCount, menuItemCount, lastActivity] =
    await Promise.all([
      prisma.room.count({ where: { hotelId } }),
      prisma.staffUser.count({ where: { hotelId } }),
      prisma.stay.count({ where: { hotelId, status: "ACTIVE" } }),
      getOpenRequestsSnapshot(hotelId, null),
      getFeedbackNeedsAttentionCount(hotelId),
      getHotelOverdueCount(hotelId),
      prisma.supportTicket.count({ where: { hotelId, status: { in: TICKET_OPEN_STATUSES } } }),
      getOpenOrderCount(hotelId, null),
      prisma.menuItem.count({ where: { hotelId } }),
      prisma.stayActivity.findFirst({ where: { stay: { hotelId } }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    ]);

  return {
    roomCount,
    staffCount,
    activeStayCount,
    openRequestCount: requestSnapshot.total,
    openFeedbackCount,
    overdueTaskCount,
    openTicketCount,
    openOrderCount,
    menuItemCount,
    lastActivityAt: lastActivity?.createdAt ?? null,
  };
}
