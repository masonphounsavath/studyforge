"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Shown when a signed-in page fails to load (e.g. the database is unreachable).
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
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-zinc-500">This page couldn&apos;t load. Try again in a moment.</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => retry()} className="btn-primary">
          Try again
        </button>
        <Link href="/dashboard" className="btn-secondary">
          Back to my decks
        </Link>
      </div>
    </main>
  );
}
