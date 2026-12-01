import "server-only";

import { z } from "zod";
import type { Card } from "@/lib/types";
import { toTRPCError } from "@/server/errors";
import { createTRPCRouter, protectedProcedure } from "@/server/trpc";

const cardText = z.string().trim().min(1, "Can't be empty.").max(2000);

export const cardRouter = createTRPCRouter({
  /**
   * Manually add a card to a deck you own. Not in the original procedure
   * table — added in Phase 2 by request. RLS rejects decks you don't own.
   */
  create: protectedProcedure
    .input(
      z.object({
        deckId: z.uuid(),
        question: cardText,
        answer: cardText,
      }),
    )
    .mutation(async ({ ctx, input }): Promise<Card> => {
      const { data, error } = await ctx.supabase
        .from("cards")
        .insert({
          deck_id: input.deckId,
          question: input.question,
          answer: input.answer,
          source: "manual",
        })
        .select()
        .single();

      if (error) throw toTRPCError(error, "Deck");
      return data;
    }),

  update: protectedProcedure
    .input(
      z
        .object({
          cardId: z.uuid(),
          question: cardText.optional(),
          answer: cardText.optional(),
        })
        .refine((v) => v.question !== undefined || v.answer !== undefined, {
          message: "Provide a question or an answer to update.",
        }),
    )
    .mutation(async ({ ctx, input }): Promise<Card> => {
      // RLS limits updates to cards in decks the caller owns; otherwise zero
      // rows match and .single() reports NOT_FOUND.
      const { data, error } = await ctx.supabase
        .from("cards")
        .update({
          ...(input.question !== undefined && { question: input.question }),
          ...(input.answer !== undefined && { answer: input.answer }),
        })
        .eq("id", input.cardId)
        .select()
        .single();

      if (error) throw toTRPCError(error, "Card");
      return data;
    }),

  /** Deletes a card from a deck you own, along with its review history. */
  delete: protectedProcedure
    .input(z.object({ cardId: z.uuid() }))
    .mutation(async ({ ctx, input }): Promise<{ id: string }> => {
      const { data, error } = await ctx.supabase
        .from("cards")
        .delete()
        .eq("id", input.cardId)
        .select("id")
        .single();

      if (error) throw toTRPCError(error, "Card");
      return data;
    }),
});
