import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { canCreateRoom, roomsRemaining } from "@/lib/limits";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { Table, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { BedIcon } from "@/components/ui/Icon";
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
  const limitText = `${hotel.rooms.length}${hotel.subscription?.roomLimit != null ? ` / ${hotel.subscription.roomLimit}` : " / unlimited"} rooms${remaining !== null ? ` · ${remaining} remaining` : ""}`;

  return (
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title={`${hotel.name} · Rooms`}
        description={limitText}
        back={{ href: `/staff/platform/hotels/${hotel.id}`, label: hotel.name }}
      />

      <div className="mb-6">
        <AddRoomForm hotelId={hotel.id} canAdd={canAdd} />
      </div>

      {hotel.rooms.length === 0 ? (
        <EmptyState icon={<BedIcon />} title="No rooms yet" description="Add the hotel's rooms above." />
      ) : (
        <Table>
          <Thead>
            <tr><Th>Number</Th><Th>Type</Th><Th>Status</Th></tr>
          </Thead>
          <Tbody>
            {hotel.rooms.map((r) => (
              <Tr key={r.id}>
                <Td className="font-medium">{r.number}</Td>
                <Td className="text-slate-600">{r.type || "—"}</Td>
                <Td className="text-slate-600">{r.status}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </div>
  );
}
