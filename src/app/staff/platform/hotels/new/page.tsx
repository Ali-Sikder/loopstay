import { redirect } from "next/navigation";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import PageHeader from "@/components/ui/PageHeader";
import NewHotelForm from "./NewHotelForm";

export default async function NewHotelPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  return (
    <div className="max-w-xl">
      <PageHeader
        eyebrow="Platform Admin"
        title="New hotel"
        description="Create a new hotel customer account."
        back={{ href: "/staff/platform/hotels", label: "Hotels" }}
      />
      <NewHotelForm />
    </div>
  );
}
