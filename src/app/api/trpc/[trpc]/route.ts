import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@/server/routers/_app";
import { createTRPCContext } from "@/server/trpc";

// PDF processing (deck.uploadDocument) can take a few minutes for large decks.
export const maxDuration = 300;

function handler(req: Request) {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: createTRPCContext,
    onError:
      process.env.NODE_ENV === "development"
        ? ({ path, error }) =>
            console.error(`tRPC error on ${path ?? "<no-path>"}:`, error)
        : undefined,
  });
}

export { handler as GET, handler as POST };
