import { redirect } from "next/navigation";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import NewMenuItemForm from "./NewMenuItemForm";

export default async function NewMenuItemPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canEditContent(session.role)) redirect("/staff/menu");

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">New menu item</h1>
        <p className="text-sm text-slate-500">Add a room service, minibar, or amenity item guests can order.</p>
      </div>
      <NewMenuItemForm />
    </main>
  );
}
