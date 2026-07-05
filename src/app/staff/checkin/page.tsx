import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canCheckIn } from "@/lib/staff-session";
import CheckinForm from "./CheckinForm";
export default async function CheckinPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canCheckIn(session.role)) {
    return (<main className="mx-auto max-w-lg px-6 py-16"><h1 className="text-xl font-semibold">Check-in</h1>
      <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to check-in.</p></main>);
  }
  const hotel = await prisma.hotel.findUnique({
    where: { id: session.hotelId }, select: { slug: true, name: true, rooms: { select: { number: true } } },
  });
  const rooms = (hotel?.rooms ?? []).map((r) => r.number).sort();
  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <div><h1 className="text-xl font-semibold">Check-in a guest</h1>
          <p className="text-sm text-slate-500">{hotel?.name} · signed in as {session.name}</p></div>
        <div className="flex gap-4 text-sm font-medium text-brand">
          <Link href="/staff/stays" className="hover:underline">Stays</Link>
          <Link href="/staff/requests" className="hover:underline">Requests</Link>
        </div>
      </div>
      <CheckinForm hotelSlug={hotel?.slug ?? ""} rooms={rooms} />
    </main>
  );
}
