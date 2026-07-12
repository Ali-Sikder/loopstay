import { redirect } from "next/navigation";
import { getPlatformSession } from "@/lib/platform-session";
import PlatformLoginForm from "./PlatformLoginForm";
export default async function PlatformLoginPage() {
  const session = await getPlatformSession();
  if (session) redirect("/platform");
  return (
    <main className="flex min-h-screen items-center justify-center bg-navy px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[12px_12px_12px_4px] bg-mint text-navy" aria-hidden>
            <span className="font-serif text-xl">L</span>
          </span>
          <h1 className="hg-display mt-4 text-3xl text-white">Loomstay back office</h1>
          <p className="mt-2 text-sm text-sky-200">Internal access for Loomstay operators only.</p>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-5 shadow-lift">
          <PlatformLoginForm />
        </div>
      </div>
    </main>
  );
}
