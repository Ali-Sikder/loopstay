import { redirect } from "next/navigation";
import { getPlatformSession } from "@/lib/platform-session";
import PlatformLoginForm from "./PlatformLoginForm";
export default async function PlatformLoginPage() {
  const session = await getPlatformSession();
  if (session) redirect("/platform");
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold">Loomstay back office</h1>
        <p className="mt-1 text-sm text-slate-500">Internal access for Loomstay operators only.</p>
        <div className="mt-6"><PlatformLoginForm /></div>
      </div>
    </main>
  );
}
