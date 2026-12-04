
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

export function AddCardForm({ deckId }: { deckId: string }) {
  const trpc = useTRPC();
  const router = useRouter();
  const questionRef = useRef<HTMLTextAreaElement>(null);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const createCard = useMutation(trpc.card.create.mutationOptions());

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        createCard.mutate(
          { deckId, question, answer },
          {
            onSuccess: () => {
              setQuestion("");
              setAnswer("");
              questionRef.current?.focus();
              router.refresh();
            },
          },
        );
      }}
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7"
    >

      {/* Form heading */}
      <div className="flex items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M12 8v8M8 12h8" />
          </svg>
        </div>

        <div>
          <h2 className="section-title">Add a flashcard</h2>

          <p className="mt-1 text-sm text-muted">
            Create your own recall questions.
          </p>
        </div>
      </div>

      {/* Question field */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor={`question-${deckId}`}
            className="text-sm font-semibold"
          >
            Question
          </label>

          <span className="text-xs text-muted tabular-nums">
            {question.length}/2000
          </span>
        </div>

        <textarea
          id={`question-${deckId}`}
          ref={questionRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
          maxLength={2000}
          rows={3}
          placeholder="What do you want to remember?"
          className="input min-h-24 w-full resize-y bg-background py-3 leading-relaxed"
        />
      </div>

      {/* Answer field */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor={`answer-${deckId}`}
            className="text-sm font-semibold"
          >
            Answer
          </label>

          <span className="text-xs text-muted tabular-nums">
            {answer.length}/2000
          </span>
        </div>

        <textarea
          id={`answer-${deckId}`}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          required
          maxLength={2000}
          rows={3}
          placeholder="Write a clear, concise answer..."
          className="input min-h-24 w-full resize-y bg-background py-3 leading-relaxed"
        />
      </div>

      <ErrorText>{formatError(createCard.error)}</ErrorText>

      {/* Form footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
        <p className="max-w-xs text-xs leading-relaxed text-muted">
          Tip: Focus each flashcard on one concept
          to make it easier to remember.
        </p>

        <button
          type="submit"
          disabled={createCard.isPending}
          aria-busy={createCard.isPending}
          className="btn-primary w-full px-5 py-3 sm:w-auto"
        >
          {createCard.isPending ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
              />
              Adding…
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

              Add card
            </>
          )}
        </button>
      </div>
    </form>
  );
}
