import { redirect } from "next/navigation";
import { getPlatformSession } from "@/lib/platform-session";
import PlatformNav from "./PlatformNav";
import PlatformLogout from "./PlatformLogout";

// Loomstay back office: same family as the product, but deliberately more
// operational — Coastal Navy chrome, neutral workspace. Kept fully separate
// from hotel staff navigation.
export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const session = await getPlatformSession();
  if (!session) redirect("/platform/login");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-navy-deep bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 text-sm font-bold tracking-tight">
            <span className="flex h-6 w-6 items-center justify-center rounded-[7px_7px_7px_2px] bg-mint text-navy" aria-hidden>
              <span className="font-serif text-sm">L</span>
            </span>
            Loomstay back office
          </span>
          <PlatformNav />
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-sky-200">{session.name}</span>
            <PlatformLogout />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
