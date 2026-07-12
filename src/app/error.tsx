"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <svg viewBox="0 0 32 32" className="h-12 w-12" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="8" fill="#173D37" />
        <path d="M10 9v11a3 3 0 0 0 3 3h9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-slate-900">Something went wrong</h1>
      <p className="mt-2 text-sm text-slate-600">
        Sorry — an unexpected error occurred. Please try again, or ask reception for help if it keeps happening.
      </p>
      <button
        onClick={reset}
        className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
      >
        Try again
      </button>
    </main>
  );
}
