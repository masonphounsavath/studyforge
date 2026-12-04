
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative isolate flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6">

      {/* Background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.12),transparent_65%)]"
      />

      {/* Decorative background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(148,163,184,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.035)_1px,transparent_1px)] bg-size-[48px_48px]"
      />

      {/* Error card */}
      <section className="relative flex w-full max-w-lg flex-col items-center gap-6 rounded-3xl border border-border bg-surface p-8 text-center shadow-2xl shadow-black/20 sm:p-12">

        {/* Large error code */}
        <p className="bg-linear-to-br from-indigo-200 via-indigo-400 to-violet-500 bg-clip-text text-8xl leading-none font-bold tracking-tighter text-transparent sm:text-9xl">
          404
        </p>

        {/* Decorative icon */}
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="3" width="16" height="18" rx="2" />
            <path d="M9 8a3 3 0 1 1 4 2.8c-.7.3-1 1-1 2.2" />
            <path d="M12 17h.01" />
          </svg>
        </div>

        {/* Page message */}
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Page not found
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Lost in your notes?
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            The page you&apos;re looking for doesn&apos;t exist
            or may have been moved. Let&apos;s get you back
            on track.
          </p>
        </div>

        {/* Navigation options */}
        <div className="flex w-full flex-col gap-3 border-t border-border pt-6">
          <Link
            href="/dashboard"
            className="btn-primary w-full py-3"
          >
            Go to my decks

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>

          <Link href="/" className="btn-secondary w-full py-3">
            <span aria-hidden="true">←</span>
            Return home
          </Link>
        </div>
      </section>

      <p className="mt-6 text-xs text-muted">
        Study smarter. Remember more.
      </p>
    </main>
  );
}
