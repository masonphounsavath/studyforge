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
              router.refresh(); // re-fetch the server-rendered card list
            },
          },
        );
      }}
      className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <h2 className="font-medium">Add a card</h2>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Question
        <textarea
          ref={questionRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
          maxLength={2000}
          rows={2}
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
      <ErrorText>{formatError(createCard.error)}</ErrorText>
      <button type="submit" disabled={createCard.isPending} className="btn-primary self-start">
        {createCard.isPending ? "Adding…" : "Add card"}
      </button>
    </form>
  );
}
