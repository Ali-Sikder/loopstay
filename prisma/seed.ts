import { PrismaClient } from "@prisma/client";
import { generateAccessCode, hashCode, hashPassword } from "../src/lib/hash";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}
function minsAgo(mins: number): Date {
  return new Date(Date.now() - mins * 60 * 1000);
}

async function main() {
  const slug = "seaside";
  await prisma.hotel.deleteMany({ where: { slug } });

  const hotel = await prisma.hotel.create({
    data: {
      slug,
      name: "Seaside Boutique",
      brandColor: "#0f766e",
      wifiInfo: "Network: Seaside-Guest · Password: seabreeze2024",
      parkingInfo: "Free on-site parking behind the building. Ask reception for a pass.",
      breakfastInfo: "Served 7:00–10:00 in the courtyard restaurant.",
      checkoutInfo: "Checkout by 11:00. Late checkout on request.",
      emergencyInfo: "Reception: dial 0. Emergency services: 000.",
      rooms: {
        create: [
          { number: "101", type: "Standard" },
          { number: "102", type: "Standard" },
          { number: "204", type: "Deluxe" },
          { number: "305", type: "Suite" },
        ],
      },
    },
  });

  const managerPw = "manager123";
  const receptionPw = "reception123";
  const housekeepingPw = "housekeeping123";

  await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Morgan Ellis", email: "manager@seaside.test", role: "MANAGER", passwordHash: await hashPassword(managerPw) },
  });
  await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Alex Reed", email: "reception@seaside.test", role: "RECEPTION", passwordHash: await hashPassword(receptionPw) },
  });
  await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Sam Cole", email: "housekeeping@seaside.test", role: "HOUSEKEEPING", passwordHash: await hashPassword(housekeepingPw) },
  });

  const room204 = await prisma.room.findFirstOrThrow({ where: { hotelId: hotel.id, number: "204" } });
  const room101 = await prisma.room.findFirstOrThrow({ where: { hotelId: hotel.id, number: "101" } });

  // ── Active stay ────────────────────────────────────────────────────────
  const activeGuest = await prisma.guestProfile.create({
    data: { hotelId: hotel.id, name: "Jamie Fox", email: "jamie@example.test", phone: "+61400000000", totalStays: 1 },
  });
  const demoCode = generateAccessCode();
  const activeStay = await prisma.stay.create({
    data: {
      hotelId: hotel.id, guestProfileId: activeGuest.id, roomId: room204.id,
      checkInAt: daysFromNow(-1), checkOutAt: daysFromNow(2), status: "ACTIVE",
      accessCodeHash: await hashCode(demoCode),
    },
  });
  await prisma.room.update({ where: { id: room204.id }, data: { status: "OCCUPIED" } });
  await prisma.stayActivity.create({
    data: { stayId: activeStay.id, type: "CHECK_IN", message: "Checked in to room 204 for 3 nights", actor: "Alex Reed" },
  });

  // Sample request 1: housekeeping, new
  await prisma.guestRequest.create({
    data: {
      hotelId: hotel.id, stayId: activeStay.id, guestProfileId: activeGuest.id,
      type: "HOUSEKEEPING", priority: "NORMAL", status: "NEW", createdAt: minsAgo(30), updatedAt: minsAgo(30),
      messages: { create: [{ author: "GUEST", authorName: "Jamie Fox", body: "Could we get two extra towels, please?", createdAt: minsAgo(30) }] },
    },
  });
  await prisma.stayActivity.create({
    data: { stayId: activeStay.id, type: "REQUEST_CREATED", message: "Housekeeping request created", actor: "Jamie Fox", createdAt: minsAgo(30) },
  });

  // Sample request 2: maintenance, urgent, in progress, with staff reply + internal note
  const maintenance = await prisma.guestRequest.create({
    data: {
      hotelId: hotel.id, stayId: activeStay.id, guestProfileId: activeGuest.id,
      type: "MAINTENANCE", priority: "URGENT", status: "IN_PROGRESS", createdAt: minsAgo(90), updatedAt: minsAgo(20),
      messages: {
        create: [
          { author: "GUEST", authorName: "Jamie Fox", body: "The air conditioning isn't cooling the room.", createdAt: minsAgo(90) },
          { author: "STAFF", authorName: "Alex Reed", body: "Thanks for letting us know — maintenance is on the way now.", createdAt: minsAgo(20) },
          { author: "STAFF", authorName: "Alex Reed", body: "Likely the compressor; bring the spare remote too.", internal: true, createdAt: minsAgo(19) },
        ],
      },
    },
  });
  await prisma.stayActivity.createMany({
    data: [
      { stayId: activeStay.id, type: "REQUEST_CREATED", message: "Maintenance request created", actor: "Jamie Fox", createdAt: minsAgo(90) },
      { stayId: activeStay.id, type: "REQUEST_REPLY", message: "Staff replied to a request", actor: "Alex Reed", createdAt: minsAgo(20) },
    ],
  });

  // ── Checked-out stay (previous guest report) ────────────────────────────
  const pastGuest = await prisma.guestProfile.create({
    data: { hotelId: hotel.id, name: "Priya Nair", email: "priya@example.test", phone: "+61411111111", totalStays: 2 },
  });
  const pastStay = await prisma.stay.create({
    data: {
      hotelId: hotel.id, guestProfileId: pastGuest.id, roomId: room101.id,
      checkInAt: daysFromNow(-5), checkOutAt: daysFromNow(-2), checkedOutAt: daysFromNow(-2),
      status: "CHECKED_OUT", accessCodeHash: await hashCode(generateAccessCode()),
    },
  });
  await prisma.stayActivity.createMany({
    data: [
      { stayId: pastStay.id, type: "CHECK_IN", message: "Checked in to room 101 for 3 nights", actor: "Alex Reed", createdAt: daysFromNow(-5) },
      { stayId: pastStay.id, type: "CHECKOUT_MANUAL", message: "Stay manually checked out", actor: "Morgan Ellis", createdAt: daysFromNow(-2) },
      { stayId: pastStay.id, type: "ACCESS_REVOKED", message: "Guest portal access revoked", actor: "Morgan Ellis", createdAt: daysFromNow(-2) },
    ],
  });

  // Sample request 3 on past stay: late checkout, completed
  await prisma.guestRequest.create({
    data: {
      hotelId: hotel.id, stayId: pastStay.id, guestProfileId: pastGuest.id,
      type: "LATE_CHECKOUT", priority: "NORMAL", status: "COMPLETED", createdAt: daysFromNow(-3), updatedAt: daysFromNow(-3),
      messages: {
        create: [
          { author: "GUEST", authorName: "Priya Nair", body: "Could we have late checkout until 1pm?", createdAt: daysFromNow(-3) },
          { author: "STAFF", authorName: "Alex Reed", body: "Approved — enjoy the extra time!", createdAt: daysFromNow(-3) },
        ],
      },
    },
  });
  await prisma.stayActivity.createMany({
    data: [
      { stayId: pastStay.id, type: "REQUEST_CREATED", message: "Late checkout request created", actor: "Priya Nair", createdAt: daysFromNow(-3) },
      { stayId: pastStay.id, type: "REQUEST_COMPLETED", message: "Request marked completed", actor: "Alex Reed", createdAt: daysFromNow(-3) },
    ],
  });

  console.log("\n────────────────────────────────────────");
  console.log("  Loomstay seed complete (Stage 3)");
  console.log("────────────────────────────────────────");
  console.log("  Guest portal:  /g/seaside");
  console.log("    Room 204  ·  access code: " + demoCode + "  (active stay, 2 open requests)");
  console.log("");
  console.log("  Staff login:   /staff/login");
  console.log("    Manager       manager@seaside.test      / " + managerPw + "   (all requests)");
  console.log("    Reception     reception@seaside.test    / " + receptionPw + " (all requests)");
  console.log("    Housekeeping  housekeeping@seaside.test / " + housekeepingPw + " (housekeeping + amenities only)");
  console.log("");
  console.log("  Past stay: Priya Nair, room 101 (checked out) with a completed request.");
  console.log("────────────────────────────────────────\n");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
