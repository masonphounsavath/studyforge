"use client";

import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

/** Calls the `health` tRPC procedure from the browser to prove end-to-end plumbing. */
export function HealthCheck() {
  const trpc = useTRPC();
  const health = useQuery(trpc.health.queryOptions());

  return (
    <div className="rounded-lg border border-zinc-200 p-4 text-sm dark:border-zinc-800">
      <p className="mb-2 font-medium">System status (tRPC → Supabase)</p>
      {health.isPending && <p className="text-zinc-500">Checking…</p>}
      {health.isError && (
        <p className="text-red-600">tRPC error: {health.error.message}</p>
      )}
      {health.data && (
        <ul className="space-y-1 font-mono text-xs">
          <li>api: {health.data.ok ? "ok" : "down"}</li>
          <li>db: {health.data.db}</li>
          <li>session: {health.data.signedIn ? "signed in" : "anonymous"}</li>
          <li>server time: {health.data.serverTime.toISOString()}</li>
        </ul>
      )}
    </div>
  );
}
