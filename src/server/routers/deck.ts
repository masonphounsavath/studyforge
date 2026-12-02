import "server-only";

import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { normalizeCourseTag } from "@/lib/course";
import { DOCUMENTS_BUCKET, MAX_PDF_PAGES, MAX_SOURCE_TEXT_CHARS } from "@/lib/limits";
import type { Card, Deck } from "@/lib/types";
import { toTRPCError } from "@/server/errors";
import { assertOwnsDeck, generateCardsForDeck } from "@/server/generation";
import { extractPdfText, type ExtractedPdf } from "@/server/pdf";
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
          course_tag: normalizeCourseTag(input.courseTag),
        })
        .select()
        .single();

      if (error) throw toTRPCError(error, "Deck");
      return data;
    }),

  /**
   * Edits a deck you own: title, course tag, and whether it's public in the
   * marketplace. Only the fields provided are changed.
   */
  update: protectedProcedure
    .input(
      z
        .object({
          deckId: z.uuid(),
          title: z.string().trim().min(1, "Title is required.").max(200).optional(),
          courseTag: z.string().trim().max(50).nullable().optional(),
          isPublic: z.boolean().optional(),
        })
        .refine(
          (v) => v.title !== undefined || v.courseTag !== undefined || v.isPublic !== undefined,
          { message: "Nothing to update." },
        ),
    )
    .mutation(async ({ ctx, input }): Promise<Deck> => {
      // RLS limits updates to the caller's own decks; otherwise zero rows
      // match and .single() reports NOT_FOUND.
      const { data, error } = await ctx.supabase
        .from("decks")
        .update({
          ...(input.title !== undefined && { title: input.title }),
          ...(input.courseTag !== undefined && { course_tag: normalizeCourseTag(input.courseTag) }),
          ...(input.isPublic !== undefined && { is_public: input.isPublic }),
        })
        .eq("id", input.deckId)
        .eq("owner_id", ctx.user.id)
        .select()
        .single();

      if (error) throw toTRPCError(error, "Deck");
      return data;
    }),

  /**
   * Copies a public deck (and its cards) into your library as a new private
   * deck, recording where it came from. Runs as one database transaction.
   */
  copy: protectedProcedure
    .input(z.object({ deckId: z.uuid() }))
    .mutation(async ({ ctx, input }): Promise<{ id: string }> => {
      const { data, error } = await ctx.supabase.rpc("copy_public_deck", {
        p_deck_id: input.deckId,
      });

      if (error) {
        if (error.code === "P0002") {
          throw new TRPCError({ code: "NOT_FOUND", message: "Deck not found." });
        }
        if (error.code === "P0001") {
          throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
        }
        throw toTRPCError(error, "Deck");
      }
      return { id: data };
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

      // Best effort: remove the deck's uploaded PDFs from Storage.
      const folder = `${ctx.user.id}/${input.deckId}`;
      const { data: files } = await ctx.supabase.storage.from(DOCUMENTS_BUCKET).list(folder);
      if (files?.length) {
        await ctx.supabase.storage
          .from(DOCUMENTS_BUCKET)
          .remove(files.map((f) => `${folder}/${f.name}`));
      }
      return data;
    }),

  /**
   * Processes a PDF the browser already uploaded to Storage: extracts its
   * text and generates AI flashcards into the deck. Runs within the request
   * (up to the route's maxDuration); the browser shows progress by counting
   * the deck's cards. jobId identifies this processing run.
   */
  uploadDocument: protectedProcedure
    .input(
      z.object({
        deckId: z.uuid(),
        fileUrl: z.string().min(1).max(500),
      }),
    )
    .mutation(async ({ ctx, input }): Promise<{ jobId: string }> => {
      const jobId = crypto.randomUUID();

      // fileUrl is the Storage path; it must be inside the caller's folder for this deck.
      const prefix = `${ctx.user.id}/${input.deckId}/`;
      if (
        !input.fileUrl.startsWith(prefix) ||
        input.fileUrl.includes("..") ||
        !input.fileUrl.toLowerCase().endsWith(".pdf")
      ) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid file path." });
      }
      await assertOwnsDeck(ctx, input.deckId);

      const { data: blob, error: downloadError } = await ctx.supabase.storage
        .from(DOCUMENTS_BUCKET)
        .download(input.fileUrl);
      if (downloadError || !blob) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Uploaded file not found." });
      }

      let pdf: ExtractedPdf;
      try {
        pdf = await extractPdfText(new Uint8Array(await blob.arrayBuffer()));
      } catch {
        throw new TRPCError({ code: "BAD_REQUEST", message: "That file couldn't be read as a PDF." });
      }
      if (pdf.totalPages > MAX_PDF_PAGES) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `This PDF has ${pdf.totalPages} pages. The limit is ${MAX_PDF_PAGES}; split it into smaller files.`,
        });
      }
      if (!pdf.text) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "No selectable text was found in this PDF. Scanned or image-only slides aren't supported yet.",
        });
      }

      const { error: updateError } = await ctx.supabase
        .from("decks")
        .update({ source_file_url: input.fileUrl })
        .eq("id", input.deckId);
      if (updateError) throw toTRPCError(updateError, "Deck");

      await generateCardsForDeck(ctx, input.deckId, pdf.text.slice(0, MAX_SOURCE_TEXT_CHARS));
      return { jobId };
    }),

  /**
   * Generates AI flashcards from text and inserts them into a deck you own.
   * Called by uploadDocument; also callable directly with any text.
   */
  generateCards: protectedProcedure
    .input(
      z.object({
        deckId: z.uuid(),
        sourceText: z.string().trim().min(1).max(MAX_SOURCE_TEXT_CHARS),
      }),
    )
    .mutation(({ ctx, input }): Promise<Card[]> =>
      generateCardsForDeck(ctx, input.deckId, input.sourceText),
    ),
});
