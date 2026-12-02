import "server-only";

import { cardRouter } from "@/server/routers/card";
import { deckRouter } from "@/server/routers/deck";
import { reviewRouter } from "@/server/routers/review";
import { createTRPCRouter } from "@/server/trpc";

export const appRouter = createTRPCRouter({
  deck: deckRouter,
  card: cardRouter,
  review: reviewRouter,
});

export type AppRouter = typeof appRouter;
