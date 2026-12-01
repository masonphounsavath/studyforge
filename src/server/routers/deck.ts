import "server-only";

import { z } from "zod";
import type { Deck } from "@/lib/types";
import { toTRPCError } from "@/server/errors";
import { createTRPCRouter, protectedProcedure } from "@/server/trpc";

export const deckRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().trim().min(1, "Title is required.").max(200),
        courseTag: z.string().trim().max(50).optional(),
      }),
    )
    .mutation(async ({ ctx, input }): Promise<Deck> => {
      const { data, error } = await ctx.supabase
        .from("decks")
        .insert({
          owner_id: ctx.user.id, // from the session, never from input
          title: input.title,
          course_tag: input.courseTag || null,
        })
        .select()
        .single();

      if (error) throw toTRPCError(error, "Deck");
      return data;
    }),

  /** Deletes a deck you own, along with its cards and their review history. */
  delete: protectedProcedure
    .input(z.object({ deckId: z.uuid() }))
    .mutation(async ({ ctx, input }): Promise<{ id: string }> => {
      // RLS limits deletes to the caller's own decks; otherwise zero rows
      // match and .single() reports NOT_FOUND.
      const { data, error } = await ctx.supabase
        .from("decks")
        .delete()
        .eq("id", input.deckId)
        .select("id")
        .single();

      if (error) throw toTRPCError(error, "Deck");
      return data;
    }),
});
