import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import NewSupportTicketForm from "./NewSupportTicketForm";

export default async function NewSupportTicketPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureSupportTicketsEnabled: true } });
  if (!hotel?.featureSupportTicketsEnabled) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Support</h1>
        <p className="mt-2 text-sm text-slate-600">Support tickets are not enabled for your hotel.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">New support ticket</h1>
        <p className="text-sm text-slate-500">Tell the Loomstay team what's going on.</p>
      </div>
      <NewSupportTicketForm />
    </main>
  );
}
