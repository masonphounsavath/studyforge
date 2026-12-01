"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import type { Card } from "@/lib/types";
import { useTRPC } from "@/trpc/client";

export function CardItem({ card, index }: { card: Card; index: number }) {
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

  return (
    <li className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs text-zinc-500">
        <span>
          #{index} · {card.source === "ai_generated" ? "AI-generated" : "Manual"}
        </span>
        {!editing && (
          <span className="flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={startEditing} className="text-sm text-zinc-700 underline dark:text-zinc-300">
              Edit
            </button>
            <ConfirmDeleteButton
              label="Delete"
              confirmText="Delete card?"
              onConfirm={() => deleteCard.mutate({ cardId: card.id })}
              pending={deleteCard.isPending}
            />
          </span>
        )}
      </div>
      {!editing && <ErrorText>{formatError(deleteCard.error)}</ErrorText>}

      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="flex flex-col gap-3"
        >
          <label className="flex flex-col gap-1 text-sm font-medium">
            Question
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
              maxLength={2000}
              rows={2}
              autoFocus
              className="input resize-y"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Answer
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
              maxLength={2000}
              rows={2}
              className="input resize-y"
            />
          </label>
          <ErrorText>{formatError(updateCard.error)}</ErrorText>
          <div className="flex gap-2">
            <button type="submit" disabled={updateCard.isPending} className="btn-primary">
              {updateCard.isPending ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <dl className="flex flex-col gap-2">
          <div>
            <dt className="sr-only">Question</dt>
            <dd className="font-medium whitespace-pre-wrap break-words">{card.question}</dd>
          </div>
          <div>
            <dt className="sr-only">Answer</dt>
            <dd className="text-zinc-600 whitespace-pre-wrap break-words dark:text-zinc-400">{card.answer}</dd>
          </div>
        </dl>
      )}
    </li>
  );
}
