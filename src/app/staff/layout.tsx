import { getStaffSession } from "@/lib/staff-session";
import StaffNav from "./StaffNav";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) return <>{children}</>;
  return (
    <>
      <StaffNav name={session.name} role={session.role} />
      {children}
    </>
  );
}
