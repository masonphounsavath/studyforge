
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import {
  DOCUMENTS_BUCKET,
  MAX_PDF_BYTES,
  MAX_PDF_PAGES,
} from "@/lib/limits";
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

  const uploadDocument = useMutation(
    trpc.deck.uploadDocument.mutationOptions(),
  );

  // While processing, count the deck's cards to show progress.
  useEffect(() => {
    if (stage !== "processing") return;

    const supabase = createClient();

    const timer = setInterval(async () => {
      const { count } = await supabase
        .from("cards")
        .select("id", { count: "exact", head: true })
        .eq("deck_id", deckId);

      if (count !== null) {
        setNewCards(Math.max(0, count - initialCardCount));
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [stage, deckId, initialCardCount]);

  async function handleFile(file: File) {
    setError(null);
    setNewCards(0);

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please choose a PDF file.");
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      setError(
        `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 50 MB.`,
      );
      return;
    }

    // 1. Upload directly to Supabase Storage.
    setStage("uploading");

    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]+/g, "_")
      .slice(-80);

    const path = `${userId}/${deckId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await createClient()
      .storage.from(DOCUMENTS_BUCKET)
      .upload(path, file, {
        contentType: "application/pdf",
      });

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
          router.refresh();
        },
      },
    );
  }

  const busy =
    stage === "uploading" || stage === "processing";

  return (
    <section
      aria-label="AI flashcard generation"
      className="flex flex-col gap-5 rounded-2xl border border-primary/20 bg-surface p-5 shadow-sm sm:p-6"
    >

      {/* Section heading */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
            <path d="M5 3v4M3 5h4M19 17v4m-2-2h4" />
          </svg>
        </div>

        <div>
          <h2 className="section-title">
            AI flashcard generation
          </h2>

          <p className="mt-1 text-xs text-muted">
            Turn your notes into knowledge.
          </p>
        </div>
      </div>

      {/* Existing file input */}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        aria-label="Select a PDF file"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) handleFile(file);
        }}
      />

      {/* Upload panel */}
      <div
        className={`flex flex-col items-center gap-4 rounded-2xl border bg-background px-5 py-8 text-center ${
          busy
            ? "border-primary/30"
            : "border-dashed border-input-border"
        }`}
      >
        {busy ? (

          /* Uploading and processing states */
          <div
            role="status"
            aria-live="polite"
            className="flex w-full flex-col items-center gap-4"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft">
              <span
                aria-hidden="true"
                className="size-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary motion-reduce:animate-none"
              />
            </div>

            <h3 className="font-semibold">
              {stage === "uploading"
                ? "Uploading your PDF"
                : "Generating flashcards"}
            </h3>

            <p className="text-sm leading-relaxed text-muted">
              {stage === "uploading" && (
                "Securely uploading your document."
              )}

              {stage === "processing" &&
                (newCards === 0
                  ? "Reading your notes and writing recall questions. Large decks can take a few minutes."
                  : `Generated ${newCards} ${
                      newCards === 1 ? "card" : "cards"
                    } so far…`)}
            </p>

            {stage === "processing" && newCards > 0 && (
              <div className="rounded-xl border border-success/20 bg-success/10 px-5 py-3">
                <p className="text-3xl font-bold text-success tabular-nums">
                  {newCards}
                </p>

                <p className="mt-1 text-xs text-success">
                  Cards generated so far
                </p>
              </div>
            )}

            <p className="text-xs text-muted">
              Please keep this page open.
            </p>
          </div>
        ) : (

          /* Idle and completed states */
          <>
            <div
              className={`flex size-14 items-center justify-center rounded-2xl ${
                stage === "done"
                  ? "bg-success/10 text-success"
                  : "bg-primary-soft text-primary"
              }`}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {stage === "done" ? (
                  <>
                    <circle cx="12" cy="12" r="10" />
                    <path d="m8 12 3 3 5-6" />
                  </>
                ) : (
                  <>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                    <path d="M14 2v6h6" />
                    <path d="M12 18v-6m-3 3 3-3 3 3" />
                  </>
                )}
              </svg>
            </div>

            <h3 className="font-semibold">
              {stage === "done"
                ? "Generation complete"
                : "Upload lecture notes"}
            </h3>

            <p className="text-sm leading-relaxed text-muted">
              {stage === "done"
                ? "Your new flashcards are ready to review."
                : "Choose a PDF and automatically generate flashcards from your course material."}
            </p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="btn-primary w-full py-3"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 16V4m-5 5 5-5 5 5" />
                <path d="M4 16v4h16v-4" />
              </svg>

              {stage === "done"
                ? "Upload another PDF"
                : "Choose PDF"}
            </button>
          </>
        )}

        <div className="border-t border-border pt-4">
          <p className="text-xs leading-relaxed text-muted">
            PDF files only · Up to 50 MB
          </p>

          <p className="mt-1 text-xs text-muted">
            Maximum {MAX_PDF_PAGES} pages
          </p>
        </div>
      </div>

      {/* Success message */}
      {stage === "done" && (
        <div
          role="status"
          className="rounded-xl border border-success/20 bg-success/10 p-4 text-sm leading-relaxed text-success"
        >
          <p className="mb-1 font-semibold">
            Flashcards generated successfully
          </p>

          <p>
            Review your new AI-generated cards in the
            flashcard list and edit anything that&apos;s off.
          </p>
        </div>
      )}

      <ErrorText>{error}</ErrorText>

      <p className="text-xs leading-relaxed text-muted">
        AI-generated content may contain inaccuracies.
        Always review your flashcards before studying.
      </p>
    </section>
  );
}
