import { redirect } from "next/navigation";
import { getPlatformSession } from "@/lib/platform-session";
import PlatformNav from "./PlatformNav";
import PlatformLogout from "./PlatformLogout";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const session = await getPlatformSession();
  if (!session) redirect("/platform/login");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
              <rect x="2" y="2" width="28" height="28" rx="8" fill="#173D37" />
              <path d="M10 9v11a3 3 0 0 0 3 3h9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            Loomstay back office
          </span>
          <PlatformNav />
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-slate-300">{session.name}</span>
            <PlatformLogout />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
