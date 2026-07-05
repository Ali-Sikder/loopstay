import Link from "next/link";
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-8 px-6 py-16">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Loomstay</h1>
        <p className="mt-2 text-slate-600">Branded digital concierge and hotel operations portal.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/g/seaside" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
          <h2 className="font-medium">Guest portal (demo)</h2>
          <p className="mt-1 text-sm text-slate-500">One-QR guest entry for “Seaside Boutique”.</p>
        </Link>
        <Link href="/staff/login" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
          <h2 className="font-medium">Staff login</h2>
          <p className="mt-1 text-sm text-slate-500">Reception / manager sign-in.</p>
        </Link>
      </div>
      <p className="text-xs text-slate-400">Test credentials are printed by the seed script. See README.</p>
    </main>
  );
}
