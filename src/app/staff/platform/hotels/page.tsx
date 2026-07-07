import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { HOTEL_STATUS_LABEL, HOTEL_STATUS_BADGE, ACCOUNT_HEALTH_LABEL, ACCOUNT_HEALTH_BADGE } from "@/lib/crm";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Table, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";

export default async function PlatformHotelsPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const hotels = await prisma.hotel.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { rooms: true, staff: true } },
      subscription: { select: { planName: true, status: true } },
    },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title="Hotels"
        description="All hotel customers on the platform."
        action={<Link href="/staff/platform/hotels/new" className={buttonClasses("primary")}>+ New hotel</Link>}
      />

      <Table>
        <Thead>
          <tr>
            <Th>Hotel</Th>
            <Th>Status</Th>
            <Th>Health</Th>
            <Th>Plan</Th>
            <Th>Rooms</Th>
            <Th>Staff</Th>
          </tr>
        </Thead>
        <Tbody>
          {hotels.map((h) => (
            <Tr key={h.id}>
              <Td>
                <Link href={`/staff/platform/hotels/${h.id}`} className="font-medium text-brand hover:underline">
                  {h.name}
                </Link>
                <p className="text-xs text-slate-400">/g/{h.slug}</p>
              </Td>
              <Td>
                {h.status ? <Badge tone={HOTEL_STATUS_BADGE[h.status]}>{HOTEL_STATUS_LABEL[h.status]}</Badge> : <span className="text-slate-400">—</span>}
              </Td>
              <Td>
                {h.accountHealth ? <Badge tone={ACCOUNT_HEALTH_BADGE[h.accountHealth]}>{ACCOUNT_HEALTH_LABEL[h.accountHealth]}</Badge> : <span className="text-slate-400">—</span>}
              </Td>
              <Td className="text-slate-600">{h.subscription?.planName || "—"}</Td>
              <Td className="text-slate-600">{h._count.rooms}</Td>
              <Td className="text-slate-600">{h._count.staff}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </div>
  );
}
