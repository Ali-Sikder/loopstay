import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { canCreateRoom, roomsRemaining } from "@/lib/limits";
import AddRoomForm from "./AddRoomForm";

export default async function HotelRoomsPage({ params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    include: { subscription: true, rooms: { orderBy: { number: "asc" } } },
  });
  if (!hotel) notFound();

  const remaining = roomsRemaining(hotel.subscription, hotel.rooms.length);
  const canAdd = canCreateRoom(hotel.subscription, hotel.rooms.length);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href={`/staff/platform/hotels/${hotel.id}`} className="text-sm text-brand hover:underline">← {hotel.name}</Link>
        <h1 className="mt-2 text-2xl font-semibold">Rooms</h1>
        <p className="text-sm text-slate-500">
          {hotel.rooms.length}{hotel.subscription?.roomLimit != null ? ` / ${hotel.subscription.roomLimit}` : " / unlimited"} rooms
          {remaining !== null ? ` · ${remaining} remaining` : ""}
        </p>
      </div>

      <div className="mb-6">
        <AddRoomForm hotelId={hotel.id} canAdd={canAdd} />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Number</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {hotel.rooms.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium">{r.number}</td>
                <td className="px-4 py-3 text-slate-600">{r.type || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
