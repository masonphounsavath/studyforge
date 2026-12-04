
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import type { Card } from "@/lib/types";
import { useTRPC } from "@/trpc/client";

export function CardItem({
  card,
  index,
}: {
  card: Card;
  index: number;
}) {
  const trpc = useTRPC();
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [question, setQuestion] = useState(card.question);
  const [answer, setAnswer] = useState(card.answer);

  const updateCard = useMutation(
    trpc.card.update.mutationOptions({
      onSuccess: () => {
        setEditing(false);
        router.refresh();
      },
    }),
  );

  const deleteCard = useMutation(
    trpc.card.delete.mutationOptions({
      onSuccess: () => router.refresh(),
    }),
  );

  function startEditing() {
    setQuestion(card.question);
    setAnswer(card.answer);
    updateCard.reset();
    setEditing(true);
  }

  function save() {
    // Only send fields that changed.
    const changes = {
      ...(question.trim() !== card.question && { question }),
      ...(answer.trim() !== card.answer && { answer }),
    };

    if (Object.keys(changes).length === 0) {
      setEditing(false);
      return;
    }

    updateCard.mutate({ cardId: card.id, ...changes });
  }

  const isAiGenerated = card.source === "ai_generated";

  return (
    <li className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-colors hover:border-input-border/60 sm:p-6">

      {/* Card header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-muted">
            #{String(index).padStart(2, "0")}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
              isAiGenerated
                ? "bg-primary-soft text-primary"
                : "bg-surface-hover text-muted"
            }`}
          >
            {isAiGenerated && (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
              </svg>
            )}

            {isAiGenerated ? "AI-generated" : "Manual"}
          </span>
        </div>

        {/* Editing and deletion controls */}
        {!editing && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startEditing}
              className="btn-secondary px-3 py-2"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m16 3 5 5M4 20l4-1L21 6l-3-3L5 16l-1 4Z" />
              </svg>

              Edit
            </button>

            <ConfirmDeleteButton
              label="Delete"
              confirmText="Delete card?"
              onConfirm={() => deleteCard.mutate({ cardId: card.id })}
              pending={deleteCard.isPending}
            />
          </div>
        )}
      </div>

      {!editing && (
        <ErrorText>{formatError(deleteCard.error)}</ErrorText>
      )}

      {editing ? (

        /* Edit mode */
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="flex flex-col gap-5"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`edit-question-${card.id}`}
                className="text-sm font-medium"
              >
                Question
              </label>

              <span className="text-xs text-muted tabular-nums">
                {question.length}/2000
              </span>
            </div>

            <textarea
              id={`edit-question-${card.id}`}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
              maxLength={2000}
              rows={3}
              autoFocus
              className="input w-full resize-y bg-background py-3"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`edit-answer-${card.id}`}
                className="text-sm font-medium"
              >
                Answer
              </label>

              <span className="text-xs text-muted tabular-nums">
                {answer.length}/2000
              </span>
            </div>

            <textarea
              id={`edit-answer-${card.id}`}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
              maxLength={2000}
              rows={3}
              className="input w-full resize-y bg-background py-3"
            />
          </div>

          <ErrorText>{formatError(updateCard.error)}</ErrorText>

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <button
              type="submit"
              disabled={updateCard.isPending}
              aria-busy={updateCard.isPending}
              className="btn-primary"
            >
              {updateCard.isPending ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
                  />
                  Saving…
                </>
              ) : (
                "Save"
              )}
            </button>

            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (

        /* Display mode */
        <dl className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <dt className="text-xs font-semibold tracking-widest text-primary uppercase">
              Question
            </dt>

            <dd className="text-lg leading-relaxed font-semibold whitespace-pre-wrap wrap-break-word">
              {card.question}
            </dd>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4">
            <dt className="text-xs font-semibold tracking-widest text-muted uppercase">
              Answer
            </dt>

            <dd className="text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-slate-300">
              {card.answer}
            </dd>
          </div>
        </dl>
      )}
    </li>
  );
}
