import "server-only";

import { cardRouter } from "@/server/routers/card";
import { deckRouter } from "@/server/routers/deck";
import { reviewRouter } from "@/server/routers/review";
import { createTRPCRouter, publicProcedure } from "@/server/trpc";

export const appRouter = createTRPCRouter({
  deck: deckRouter,
  card: cardRouter,
  review: reviewRouter,

  /**
   * Phase 1 plumbing check: proves client → tRPC → Supabase round-trip and
   * reports whether the caller has a session. Not part of the product API.
   */
  health: publicProcedure.query(async ({ ctx }) => {
    const { error } = await ctx.supabase
      .from("profiles")
      .select("id", { count: "exact", head: true });

    return {
      ok: true,
      db: error ? `error: ${error.message}` : "connected",
      signedIn: ctx.user !== null,
      serverTime: new Date(),
    };
  }),
});

export type AppRouter = typeof appRouter;
