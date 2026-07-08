import Link from "next/link";

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="8" fill="#0f766e" />
        <path d="M10 9v11a3 3 0 0 0 3 3h9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      <span className="text-lg font-semibold tracking-tight text-slate-900">Loomstay</span>
    </span>
  );
}

const FEATURES = [
  {
    title: "A guest portal in every room",
    body: "Guests scan a QR card by the bed — no app, no download — and get your Wi-Fi, hotel guide, and a direct line to your team, in your branding.",
  },
  {
    title: "One inbox for your staff",
    body: "Requests, feedback, and orders land in a single dashboard, routed to the right department. Housekeeping sees housekeeping; nothing gets lost.",
  },
  {
    title: "Room service without the phone tag",
    body: "Guests order towels, breakfast, or a late checkout from their phone. Your team accepts, replies, and delivers — every step tracked.",
  },
];

const STEPS = [
  { step: "1", title: "Scan", body: "The guest scans the QR card in their room and enters their room number and access code." },
  { step: "2", title: "Browse & request", body: "They read your guide, message your team, and place orders — all from their own phone." },
  { step: "3", title: "Respond", body: "Your staff see it instantly, reply in one tap, and the guest sees the answer on their phone." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Wordmark />
        <Link
          href="/staff/login"
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          Staff login
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-12 text-center sm:pt-20">
        <h1 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Your hotel, in every guest&rsquo;s pocket
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">
          Replace the folder in the room with a QR card. Guests get your guide, Wi-Fi, requests, and room
          service on their phone — your team gets one inbox instead of a ringing desk.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/g/seaside"
            className="w-full rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 sm:w-auto"
          >
            Try the guest demo
          </Link>
          <Link
            href="/staff/login"
            className="w-full rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:w-auto"
          >
            See the staff side
          </Link>
        </div>
        <p className="mt-4 text-xs text-slate-400">No app to install. Works in any phone browser.</p>
      </section>

      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-5xl gap-6 px-6 py-14 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-slate-900">{f.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-center text-2xl font-semibold tracking-tight text-slate-900">How it works</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.step} className="text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
                {s.step}
              </div>
              <h3 className="mt-3 font-medium text-slate-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 sm:flex-row">
          <Wordmark />
          <p className="text-xs text-slate-400">Built for boutique hotels and motels.</p>
        </div>
      </footer>
    </main>
  );
}
