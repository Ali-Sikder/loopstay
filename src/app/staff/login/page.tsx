import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/staff-session";
import StaffLoginForm from "./StaffLoginForm";
export default async function StaffLoginPage() {
  const session = await getStaffSession();
  if (session) redirect("/staff/dashboard");
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[12px_12px_12px_4px] bg-forest text-white" aria-hidden>
            <span className="font-serif text-xl">L</span>
          </span>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-forest-500">Loomstay</p>
          <h1 className="hg-display mt-1 text-3xl text-ink">Staff sign in</h1>
          <p className="mt-2 text-sm text-slate-500">Reception, manager, and department access.</p>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-5 shadow-card">
          <StaffLoginForm />
        </div>
      </div>
    </main>
  );
}
