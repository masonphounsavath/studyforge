
"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Shown when a signed-in page fails to load.
 * retry() re-fetches the page's server data, unlike reset().
 */
export default function ProtectedError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative isolate flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 sm:px-6">

      {/* Background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.08),transparent_65%)]"
      />

      {/* Error card */}
      <section className="flex w-full max-w-lg flex-col items-center gap-6 rounded-3xl border border-border bg-surface p-8 text-center shadow-2xl shadow-black/20 sm:p-12">

        {/* Warning icon */}
        <div className="flex size-20 items-center justify-center rounded-3xl border border-warning/20 bg-warning/10 text-warning">
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10.3 3.9 2.1 18a2 2 0 0 0 1.7 3h16.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            <path d="M12 9v4M12 17h.01" />
          </svg>
        </div>

        {/* Error message */}
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-warning uppercase">
            Unexpected error
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Something went wrong
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            This page couldn&apos;t load. Try again in a moment
            or return to your dashboard.
          </p>
        </div>

        {/* Recovery actions */}
        <div className="flex w-full flex-col gap-3 border-t border-border pt-6">
          <button
            type="button"
            onClick={() => retry()}
            className="btn-primary w-full py-3"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M6.1 7a7 7 0 0 1 11.6-2L20 12M4 12l2.3 7A7 7 0 0 0 17.9 17" />
            </svg>

            Try again
          </button>

          <Link
            href="/dashboard"
            className="btn-secondary w-full py-3"
          >
            <span aria-hidden="true">←</span>
            Back to my decks
          </Link>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          If the problem persists, try refreshing your browser.
        </p>
      </section>

      <p className="mt-6 text-xs text-muted">
        Study smarter. Remember more.
      </p>
    </main>
  );
}
