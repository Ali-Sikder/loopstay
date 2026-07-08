import { redirect } from "next/navigation";
import { getPlatformSession } from "@/lib/platform-session";
import PageHeader from "@/components/ui/PageHeader";
import NewHotelForm from "./NewHotelForm";

export default async function NewHotelPage() {
  const session = await getPlatformSession();
  if (!session) redirect("/platform/login");

  return (
    <div className="max-w-xl">
      <PageHeader
        eyebrow="Platform Admin"
        title="New hotel"
        description="Create a new hotel customer account."
        back={{ href: "/platform/hotels", label: "Hotels" }}
      />
      <NewHotelForm />
    </div>
  );
}
