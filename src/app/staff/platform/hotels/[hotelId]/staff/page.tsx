import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { ROLE_LABEL } from "@/lib/roles";
import { canCreateStaff, staffRemaining } from "@/lib/limits";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { Table, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { CheckSquareIcon } from "@/components/ui/Icon";
import AddStaffForm from "./AddStaffForm";
import StaffRowActions from "./StaffRowActions";

export default async function HotelStaffPage({ params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    include: { subscription: true, staff: { orderBy: { createdAt: "asc" } } },
  });
  if (!hotel) notFound();

  const remaining = staffRemaining(hotel.subscription, hotel.staff.length);
  const canAdd = canCreateStaff(hotel.subscription, hotel.staff.length);
  const limitText = `${hotel.staff.length}${hotel.subscription?.staffLimit != null ? ` / ${hotel.subscription.staffLimit}` : " / unlimited"} staff users${remaining !== null ? ` · ${remaining} remaining` : ""}`;

  return (
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title={`${hotel.name} · Staff`}
        description={limitText}
        back={{ href: `/staff/platform/hotels/${hotel.id}`, label: hotel.name }}
      />

      <div className="mb-6">
        <AddStaffForm hotelId={hotel.id} canAdd={canAdd} />
      </div>

      {hotel.staff.length === 0 ? (
        <EmptyState icon={<CheckSquareIcon />} title="No staff yet" description="Add the hotel's staff users above." />
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Name</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Actions</Th>
            </tr>
          </Thead>
          <Tbody>
            {hotel.staff.map((s) => (
              <Tr key={s.id}>
                <Td className="font-medium">{s.name}</Td>
                <Td className="text-slate-600">{s.email}</Td>
                <Td className="text-slate-600">{ROLE_LABEL[s.role] || s.role}</Td>
                <Td>
                  <Badge tone={s.active ? "emerald" : "slate"}>{s.active ? "Active" : "Deactivated"}</Badge>
                </Td>
                <Td>
                  <StaffRowActions hotelId={hotel.id} staffId={s.id} active={s.active} isSelf={s.id === session.id} />
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </div>
  );
}
