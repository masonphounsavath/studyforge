
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

export function CreateDeckForm() {
  const trpc = useTRPC();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [courseTag, setCourseTag] = useState("");

  const createDeck = useMutation(
    trpc.deck.create.mutationOptions({
      onSuccess: (deck) => router.push(`/decks/${deck.id}`),
    }),
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        createDeck.mutate({
          title,
          courseTag: courseTag || undefined,
        });
      }}
      className="relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7"
    >

      {/* Decorative background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-indigo-500/10 blur-3xl"
      />

      {/* Form heading */}
      <div className="relative flex items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <svg
            width="25"
            height="25"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>

        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Create a new deck
          </h2>

          <p className="mt-1 text-sm text-muted">
            Give your next study topic a home.
          </p>
        </div>
      </div>

      {/* Input fields */}
      <div className="relative grid gap-4 md:grid-cols-[2fr_1fr]">

        {/* Deck title */}
        <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
          Deck title

          <div className="relative">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            >
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 8h8M8 12h8M8 16h4" />
            </svg>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
              placeholder="e.g. Lecture 7: Hash tables"
              className="input w-full bg-background py-3 pl-11"
            />
          </div>
        </label>

        {/* Course tag */}
        <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
          <span>
            Course <span className="sr-only">tag</span>{" "}
            <span className="text-xs font-normal text-muted">
              (optional)
            </span>
          </span>

          <div className="relative">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            >
              <path d="M20 13 13 20a2 2 0 0 1-3 0l-7-7V3h10l7 7a2 2 0 0 1 0 3Z" />
              <circle cx="7.5" cy="7.5" r="1" />
            </svg>

            <input
              value={courseTag}
              onChange={(e) => setCourseTag(e.target.value)}
              maxLength={50}
              placeholder="e.g. COMP 426"
              className="input w-full bg-background py-3 pl-11"
            />
          </div>
        </label>
      </div>

      {/* Existing error handling */}
      <ErrorText>{formatError(createDeck.error)}</ErrorText>

      {/* Form footer */}
      <div className="relative flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">

        <p className="max-w-sm text-xs leading-relaxed text-muted">
          You can add flashcards manually or generate them
          from a PDF after creating your deck.
        </p>

        <button
          type="submit"
          disabled={createDeck.isPending}
          aria-busy={createDeck.isPending}
          className="btn-primary w-full px-6 py-3 sm:w-auto"
        >
          {createDeck.isPending ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
              />
              Creating…
            </>
          ) : (
            <>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>

              Create deck
            </>
          )}
        </button>
      </div>
    </form>
  );
}
