import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canCheckIn } from "@/lib/staff-session";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import CheckinForm from "./CheckinForm";

export default async function CheckinPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canCheckIn(session.role)) {
    return (
      <div>
        <PageHeader title="Check-in" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to check-in.`} />
      </div>
    );
  }
  const hotel = await prisma.hotel.findUnique({
    where: { id: session.hotelId }, select: { slug: true, name: true, rooms: { select: { number: true } } },
  });
  const rooms = (hotel?.rooms ?? []).map((r) => r.number).sort();
  return (
    <div className="max-w-lg">
      <PageHeader title="Check-in a guest" description={`${hotel?.name} · signed in as ${session.name}`} />
      <CheckinForm hotelSlug={hotel?.slug ?? ""} rooms={rooms} />
    </div>
  );
}
