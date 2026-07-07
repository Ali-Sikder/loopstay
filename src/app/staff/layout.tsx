import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import StaffNav from "./StaffNav";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) return <>{children}</>;
  const hotel = await prisma.hotel.findUnique({
    where: { id: session.hotelId },
    select: { featureSupportTicketsEnabled: true, featureGuestOrderingEnabled: true },
  });
  return (
    <>
      <StaffNav
        name={session.name} role={session.role}
        showSupport={!!hotel?.featureSupportTicketsEnabled}
        showOrders={!!hotel?.featureGuestOrderingEnabled}
      />
      {children}
    </>
  );
}
