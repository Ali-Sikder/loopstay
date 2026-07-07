import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import AppShell from "./AppShell";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) return <>{children}</>;
  const hotel = await prisma.hotel.findUnique({
    where: { id: session.hotelId },
    select: { name: true, featureSupportTicketsEnabled: true, featureGuestOrderingEnabled: true },
  });
  return (
    <AppShell
      name={session.name} role={session.role} hotelName={hotel?.name ?? ""}
      showSupport={!!hotel?.featureSupportTicketsEnabled}
      showOrders={!!hotel?.featureGuestOrderingEnabled}
    >
      {children}
    </AppShell>
  );
}
