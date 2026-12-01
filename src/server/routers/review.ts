import "server-only";

import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { RATING_GRADE, RATINGS, nextDueAt, sm2 } from "@/lib/sm2";
import { toTRPCError } from "@/server/errors";
import { createTRPCRouter, protectedProcedure } from "@/server/trpc";

export const reviewRouter = createTRPCRouter({
  /**
   * Records a rating (forgot / hard / good) for a card in a deck you own. The
   * new SM-2 schedule is computed here from the card's latest review, never
   * taken from the client.
   */
  submit: protectedProcedure
    .input(
      z.object({
        cardId: z.uuid(),
        rating: z.enum(RATINGS),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // The review_logs policy only checks user_id, so confirm here that the
      // card is in one of the caller's own decks (not someone's public deck).
      // Both lookups are independent, so run them together.
      const [cardRes, prevRes] = await Promise.all([
        ctx.supabase
          .from("cards")
          .select("id, decks!inner(owner_id)")
          .eq("id", input.cardId)
          .eq("decks.owner_id", ctx.user.id)
          .maybeSingle(),
        ctx.supabase
          .from("card_review_state")
          .select("interval_days, ease_factor")
          .eq("user_id", ctx.user.id)
          .eq("card_id", input.cardId)
          .maybeSingle(),
      ]);

      if (cardRes.error) throw toTRPCError(cardRes.error, "Card");
      if (!cardRes.data) throw new TRPCError({ code: "NOT_FOUND", message: "Card not found." });
      if (prevRes.error) throw toTRPCError(prevRes.error, "Card");

      const prev = prevRes.data;
      const grade = RATING_GRADE[input.rating];
      const result = sm2(
        prev && prev.interval_days !== null && prev.ease_factor !== null
          ? { intervalDays: prev.interval_days, easeFactor: Number(prev.ease_factor) }
          : null,
        grade,
      );
      const reviewedAt = new Date();
      const dueAt = nextDueAt(reviewedAt, result.intervalDays);

      const { error } = await ctx.supabase.from("review_logs").insert({
        card_id: input.cardId,
        user_id: ctx.user.id,
        reviewed_at: reviewedAt.toISOString(),
        grade,
        interval_days: result.intervalDays,
        ease_factor: result.easeFactor,
        next_due_at: dueAt.toISOString(),
      });

      if (error) throw toTRPCError(error, "Card");
      return { ...result, nextDueAt: dueAt };
    }),
});
