import { redirect } from "next/navigation";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import PageHeader from "@/components/ui/PageHeader";
import NewMenuItemForm from "./NewMenuItemForm";

export default async function NewMenuItemPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canEditContent(session.role)) redirect("/staff/menu");

  return (
    <div className="max-w-xl">
      <PageHeader
        title="New menu item"
        description="Add a room service, minibar, or amenity item guests can order."
        back={{ href: "/staff/menu", label: "Menu" }}
      />
      <NewMenuItemForm />
    </div>
  );
}
