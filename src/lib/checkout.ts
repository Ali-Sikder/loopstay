import { prisma } from "./prisma";

export async function checkoutStay(stayId: string, opts: { actor?: string; auto?: boolean } = {}) {
  const actor = opts.actor ?? "system";
  const type = opts.auto ? "CHECKOUT_AUTO" : "CHECKOUT_MANUAL";
  return prisma.$transaction(async (tx) => {
    const stay = await tx.stay.findUnique({ where: { id: stayId } });
    if (!stay) throw new Error("Stay not found");
    if (stay.status === "CHECKED_OUT") return stay;
    const now = new Date();
    const updated = await tx.stay.update({ where: { id: stayId }, data: { status: "CHECKED_OUT", checkedOutAt: now } });
    await tx.guestSession.updateMany({ where: { stayId, revokedAt: null }, data: { revokedAt: now } });
    await tx.room.update({ where: { id: stay.roomId }, data: { status: "VACANT" } });
    await tx.stayActivity.createMany({
      data: [
        { stayId, type, message: opts.auto ? "Stay automatically checked out" : "Stay manually checked out", actor },
        { stayId, type: "ACCESS_REVOKED", message: "Guest portal access revoked", actor },
      ],
    });
    return updated;
  });
}
