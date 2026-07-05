import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/staff-session";
import StaffLoginForm from "./StaffLoginForm";
export default async function StaffLoginPage() {
  const session = await getStaffSession();
  if (session) redirect("/staff/dashboard");
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold">Staff sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Reception, manager, and department access.</p>
        <div className="mt-6"><StaffLoginForm /></div>
      </div>
    </main>
  );
}
