import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import NewSupportTicketForm from "./NewSupportTicketForm";

export default async function NewSupportTicketPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureSupportTicketsEnabled: true } });
  if (!hotel?.featureSupportTicketsEnabled) {
    return (
      <div>
        <PageHeader title="Support" />
        <EmptyState title="Support not enabled" description="Support tickets are not enabled for your hotel." />
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <PageHeader title="New support ticket" description="Tell the Loomstay team what's going on." back={{ href: "/staff/support", label: "Support" }} />
      <NewSupportTicketForm />
    </div>
  );
}
