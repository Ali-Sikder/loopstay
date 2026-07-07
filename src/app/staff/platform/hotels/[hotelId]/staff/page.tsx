import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { ROLE_LABEL } from "@/lib/roles";
import { canCreateStaff, staffRemaining } from "@/lib/limits";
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

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link href={`/staff/platform/hotels/${hotel.id}`} className="text-sm text-brand hover:underline">← {hotel.name}</Link>
        <h1 className="mt-2 text-2xl font-semibold">Staff</h1>
        <p className="text-sm text-slate-500">
          {hotel.staff.length}{hotel.subscription?.staffLimit != null ? ` / ${hotel.subscription.staffLimit}` : " / unlimited"} staff users
          {remaining !== null ? ` · ${remaining} remaining` : ""}
        </p>
      </div>

      <div className="mb-6">
        <AddStaffForm hotelId={hotel.id} canAdd={canAdd} />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {hotel.staff.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 text-slate-600">{s.email}</td>
                <td className="px-4 py-3 text-slate-600">{ROLE_LABEL[s.role] || s.role}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${s.active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                    {s.active ? "Active" : "Deactivated"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <StaffRowActions hotelId={hotel.id} staffId={s.id} active={s.active} isSelf={s.id === session.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
