import { redirect } from "next/navigation";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import NewHotelForm from "./NewHotelForm";

export default async function NewHotelPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">New hotel</h1>
        <p className="text-sm text-slate-500">Create a new hotel customer account.</p>
      </div>
      <NewHotelForm />
    </main>
  );
}
