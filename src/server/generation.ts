import "server-only";

import { TRPCError } from "@trpc/server";
import type { Card } from "@/lib/types";
import { chunkSourceText, generateFlashcardsForChunk } from "@/server/ai/flashcards";
import { toTRPCError } from "@/server/errors";
import type { TRPCContext } from "@/server/trpc";

const CONCURRENCY = 5;

type AuthedContext = TRPCContext & { user: NonNullable<TRPCContext["user"]> };

/** Throws NOT_FOUND unless the caller owns the deck. */
export async function assertOwnsDeck(ctx: AuthedContext, deckId: string) {
  const { data, error } = await ctx.supabase
    .from("decks")
    .select("id")
    .eq("id", deckId)
    .eq("owner_id", ctx.user.id)
    .maybeSingle();
  if (error) throw toTRPCError(error, "Deck");
  if (!data) throw new TRPCError({ code: "NOT_FOUND", message: "Deck not found." });
}

/**
 * Generates AI flashcards from source text and inserts them into the deck.
 * Chunks are sent to the LLM in parallel; each chunk's cards are saved as
 * soon as they arrive, so the UI can show progress by counting cards.
 */
export async function generateCardsForDeck(
  ctx: AuthedContext,
  deckId: string,
  sourceText: string,
): Promise<Card[]> {
  // Check ownership before spending any LLM tokens.
  await assertOwnsDeck(ctx, deckId);

  const chunks = chunkSourceText(sourceText);
  if (chunks.length === 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "There's no text to generate cards from." });
  }

  const inserted: Card[] = [];
  let failedChunks = 0;
  let next = 0;

  async function worker() {
    while (next < chunks.length) {
      const chunk = chunks[next++];
      try {
        const cards = await generateFlashcardsForChunk(chunk);
        if (cards.length === 0) continue;
        const { data, error } = await ctx.supabase
          .from("cards")
          .insert(cards.map((c) => ({ ...c, deck_id: deckId, source: "ai_generated" })))
          .select();
        if (error) throw toTRPCError(error, "Deck");
        inserted.push(...data);
      } catch (err) {
        failedChunks++;
        if (process.env.NODE_ENV === "development") {
          console.error("Card generation failed for a chunk:", err);
        }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, worker));

  if (failedChunks > 0) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message:
        inserted.length > 0
          ? `Generated ${inserted.length} cards, but ${failedChunks} of ${chunks.length} sections failed. Try uploading again to fill the gaps.`
          : "Card generation failed. Please try again.",
    });
  }
  return inserted;
}
