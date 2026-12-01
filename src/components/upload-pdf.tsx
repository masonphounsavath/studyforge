"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { DOCUMENTS_BUCKET, MAX_PDF_BYTES, MAX_PDF_PAGES } from "@/lib/limits";
import { createClient } from "@/lib/supabase/client";
import { useTRPC } from "@/trpc/client";

type Stage = "idle" | "uploading" | "processing" | "done";

export function UploadPdf({
  deckId,
  userId,
  initialCardCount,
}: {
  deckId: string;
  userId: string;
  initialCardCount: number;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [newCards, setNewCards] = useState(0);

  const uploadDocument = useMutation(trpc.deck.uploadDocument.mutationOptions());

  // While processing, count the deck's cards to show progress.
  useEffect(() => {
    if (stage !== "processing") return;
    const supabase = createClient();
    const timer = setInterval(async () => {
      const { count } = await supabase
        .from("cards")
        .select("id", { count: "exact", head: true })
        .eq("deck_id", deckId);
      if (count !== null) setNewCards(Math.max(0, count - initialCardCount));
    }, 2000);
    return () => clearInterval(timer);
  }, [stage, deckId, initialCardCount]);

  async function handleFile(file: File) {
    setError(null);
    setNewCards(0);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 50 MB.`);
      return;
    }

    // 1. Upload straight from the browser to Supabase Storage (bypasses
    //    Vercel's request size limit). Storage RLS restricts to our folder.
    setStage("uploading");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-80);
    const path = `${userId}/${deckId}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await createClient()
      .storage.from(DOCUMENTS_BUCKET)
      .upload(path, file, { contentType: "application/pdf" });
    if (uploadError) {
      setStage("idle");
      setError(`Upload failed: ${uploadError.message}`);
      return;
    }

    // 2. Extract text and generate cards on the server.
    setStage("processing");
    uploadDocument.mutate(
      { deckId, fileUrl: path },
      {
        onSuccess: () => {
          setStage("done");
          router.refresh();
        },
        onError: (err) => {
          setStage("idle");
          setError(formatError(err));
          router.refresh(); // show any cards that were generated before the error
        },
      },
    );
  }

  const busy = stage === "uploading" || stage === "processing";

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <div>
        <h2 className="font-medium">Generate cards from a PDF</h2>
        <p className="text-sm text-zinc-500">
          Upload lecture slides or notes (PDF, up to 50 MB and {MAX_PDF_PAGES} pages). New cards are
          added to this deck for you to review and edit.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allow re-selecting the same file
          if (file) handleFile(file);
        }}
      />

      {busy ? (
        <div role="status" aria-live="polite" className="flex items-center gap-3 text-sm">
          <span className="size-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-100" />
          {stage === "uploading" && "Uploading PDF…"}
          {stage === "processing" &&
            (newCards === 0
              ? "Reading the PDF and writing cards… large decks can take a few minutes."
              : `Generated ${newCards} ${newCards === 1 ? "card" : "cards"} so far…`)}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-primary self-start"
        >
          {stage === "done" ? "Upload another PDF" : "Choose PDF"}
        </button>
      )}

      {stage === "done" && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          Done! The new AI-generated cards are below. Review them and edit anything that&apos;s off.
        </p>
      )}
      <ErrorText>{error}</ErrorText>
    </section>
  );
}
