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
  const contentAdminPw = "content123";
  const platformAdminPw = "platform123";
  const maintenancePw = "maintenance123";

  const managerUser = await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Morgan Ellis", email: "manager@seaside.test", role: "MANAGER", passwordHash: await hashPassword(managerPw) },
  });
  const receptionUser = await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Alex Reed", email: "reception@seaside.test", role: "RECEPTION", passwordHash: await hashPassword(receptionPw) },
  });
  const housekeepingUser = await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Sam Cole", email: "housekeeping@seaside.test", role: "HOUSEKEEPING", passwordHash: await hashPassword(housekeepingPw) },
  });
  await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Riley Chen", email: "content@seaside.test", role: "CONTENT_ADMIN", passwordHash: await hashPassword(contentAdminPw) },
  });
  await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Taylor Brooks", email: "platform@seaside.test", role: "PLATFORM_ADMIN", passwordHash: await hashPassword(platformAdminPw) },
  });
  const maintenanceUser = await prisma.staffUser.create({
    data: { hotelId: hotel.id, name: "Jordan Lee", email: "maintenance@seaside.test", role: "MAINTENANCE", passwordHash: await hashPassword(maintenancePw) },
  });

  const room204 = await prisma.room.findFirstOrThrow({ where: { hotelId: hotel.id, number: "204" } });
  const room101 = await prisma.room.findFirstOrThrow({ where: { hotelId: hotel.id, number: "101" } });

  // ── Stage 7: hotel guide items ───────────────────────────────────────────
  await prisma.guideItem.createMany({
    data: [
      { hotelId: hotel.id, category: "HOTEL_INFO", title: "Welcome to Seaside Boutique", body: "We're a 20-room boutique hotel two blocks from the beach. Reception is staffed 24/7.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "FACILITIES", title: "Pool & gym hours", body: "The rooftop pool and gym are open 6:00–22:00 daily. Towels are provided poolside.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "POLICIES", title: "Pet policy", body: "Well-behaved pets under 15kg are welcome in ground-floor rooms for a $25/night fee.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "TRANSPORT", title: "Airport shuttle", body: "Our shuttle runs on the hour, 6am–10pm. Book a seat at reception at least 2 hours ahead.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "LOCAL_AREA", title: "Nearby attractions", body: "The pier (10 min walk), farmers market (Saturdays), and old town (15 min walk) are local favourites.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "FAQ", title: "Do you offer late checkout?", body: "Late checkout until 1pm is available on request, subject to availability — just ask reception.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "EMERGENCY", title: "Fire evacuation procedure", body: "In case of alarm, leave via the nearest stairwell and assemble at the car park across the street. Do not use the lifts.", published: true, sortOrder: 0 },
      { hotelId: hotel.id, category: "OTHER", title: "Spa opening soon", body: "Draft note: our new spa wing is expected to open next quarter — not yet ready to announce to guests.", published: false, sortOrder: 0 },
    ],
  });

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

  // Sample request 1: housekeeping, new, assigned to housekeeping staff, due soon
  await prisma.guestRequest.create({
    data: {
      hotelId: hotel.id, stayId: activeStay.id, guestProfileId: activeGuest.id,
      type: "HOUSEKEEPING", priority: "NORMAL", status: "NEW", createdAt: minsAgo(30), updatedAt: minsAgo(30),
      assignedToStaffId: housekeepingUser.id, assignedDepartment: "HOUSEKEEPING", dueAt: minsAgo(-90),
      messages: { create: [{ author: "GUEST", authorName: "Jamie Fox", body: "Could we get two extra towels, please?", createdAt: minsAgo(30) }] },
    },
  });
  await prisma.stayActivity.createMany({
    data: [
      { stayId: activeStay.id, type: "REQUEST_CREATED", message: "Housekeeping request created", actor: "Jamie Fox", createdAt: minsAgo(30) },
      { stayId: activeStay.id, type: "REQUEST_ASSIGNED", message: "Request assigned to Sam Cole", actor: "Alex Reed", createdAt: minsAgo(29) },
    ],
  });

  // Sample request 2: maintenance, urgent, in progress, assigned to maintenance staff, overdue, with staff reply + internal note
  const maintenance = await prisma.guestRequest.create({
    data: {
      hotelId: hotel.id, stayId: activeStay.id, guestProfileId: activeGuest.id,
      type: "MAINTENANCE", priority: "URGENT", status: "IN_PROGRESS", createdAt: minsAgo(90), updatedAt: minsAgo(20),
      assignedToStaffId: maintenanceUser.id, assignedDepartment: "MAINTENANCE", dueAt: minsAgo(60),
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
      { stayId: activeStay.id, type: "REQUEST_ASSIGNED", message: "Request assigned to Jordan Lee", actor: "Alex Reed", createdAt: minsAgo(85) },
      { stayId: activeStay.id, type: "REQUEST_REPLY", message: "Staff replied to a request", actor: "Alex Reed", createdAt: minsAgo(20) },
    ],
  });

  // Sample feedback 1: noise complaint, low rating, acknowledged, assigned to manager, due soon, with staff reply + internal note
  await prisma.guestFeedback.create({
    data: {
      hotelId: hotel.id, stayId: activeStay.id, guestProfileId: activeGuest.id,
      rating: 2, category: "NOISE", status: "ACKNOWLEDGED", createdAt: minsAgo(45), updatedAt: minsAgo(15),
      assignedToStaffId: managerUser.id, assignedDepartment: "MANAGEMENT", dueAt: minsAgo(-45),
      messages: {
        create: [
          { author: "GUEST", authorName: "Jamie Fox", body: "There was loud music from the corridor past midnight.", createdAt: minsAgo(45) },
          { author: "STAFF", authorName: "Alex Reed", body: "Sorry about that — we've spoken to the other guests and it should be quiet tonight.", createdAt: minsAgo(15) },
          { author: "STAFF", authorName: "Alex Reed", body: "Logged as a noise complaint for room 204; offer a late checkout if it recurs.", internal: true, createdAt: minsAgo(14) },
        ],
      },
    },
  });
  await prisma.stayActivity.createMany({
    data: [
      { stayId: activeStay.id, type: "FEEDBACK_SUBMITTED", message: "Noise feedback submitted (2/5)", actor: "Jamie Fox", createdAt: minsAgo(45) },
      { stayId: activeStay.id, type: "FEEDBACK_ASSIGNED", message: "Feedback assigned to Morgan Ellis", actor: "Alex Reed", createdAt: minsAgo(16) },
      { stayId: activeStay.id, type: "FEEDBACK_REPLY", message: "Staff replied to feedback", actor: "Alex Reed", createdAt: minsAgo(15) },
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

  // Sample feedback 2 on past stay: positive, resolved
  await prisma.guestFeedback.create({
    data: {
      hotelId: hotel.id, stayId: pastStay.id, guestProfileId: pastGuest.id,
      rating: 5, category: "STAFF", status: "RESOLVED", createdAt: daysFromNow(-2), updatedAt: daysFromNow(-2),
      messages: {
        create: [
          { author: "GUEST", authorName: "Priya Nair", body: "Alex was fantastic throughout our stay — thank you!", createdAt: daysFromNow(-2) },
          { author: "STAFF", authorName: "Morgan Ellis", body: "So glad to hear it — I'll pass this along to Alex. Thank you for staying with us!", createdAt: daysFromNow(-2) },
        ],
      },
    },
  });
  await prisma.stayActivity.createMany({
    data: [
      { stayId: pastStay.id, type: "FEEDBACK_SUBMITTED", message: "Staff feedback submitted (5/5)", actor: "Priya Nair", createdAt: daysFromNow(-2) },
      { stayId: pastStay.id, type: "FEEDBACK_REPLY", message: "Staff replied to feedback", actor: "Morgan Ellis", createdAt: daysFromNow(-2) },
    ],
  });

  console.log("\n────────────────────────────────────────");
  console.log("  Loomstay seed complete");
  console.log("────────────────────────────────────────");
  console.log("  Guest portal:  /g/seaside");
  console.log("    Room 204  ·  access code: " + demoCode + "  (active stay, 2 open requests)");
  console.log("");
  console.log("  Staff login:   /staff/login");
  console.log("    Manager        manager@seaside.test  / " + managerPw + "   (all requests, content edit, feedback)");
  console.log("    Reception      reception@seaside.test / " + receptionPw + " (all requests, content view, feedback)");
  console.log("    Housekeeping   housekeeping@seaside.test / " + housekeepingPw + " (housekeeping + amenities only)");
  console.log("    Content Admin  content@seaside.test  / " + contentAdminPw + " (content edit only)");
  console.log("    Platform Admin platform@seaside.test / " + platformAdminPw + " (all requests, content edit, feedback)");
  console.log("    Maintenance    maintenance@seaside.test / " + maintenancePw + " (maintenance requests only)");
  console.log("");
  console.log("  Past stay: Priya Nair, room 101 (checked out) with a completed request.");
  console.log("  Feedback: 1 acknowledged (needs attention) + 1 resolved.");
  console.log("  Guide: 7 published items across all categories + 1 unpublished draft.");
  console.log("  Tasks: 1 due-soon housekeeping request (Sam Cole), 1 overdue maintenance request (Jordan Lee),");
  console.log("         1 due-soon feedback item (Morgan Ellis).");
  console.log("────────────────────────────────────────\n");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
