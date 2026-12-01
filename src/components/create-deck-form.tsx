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
        createDeck.mutate({ title, courseTag: courseTag || undefined });
      }}
      className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <h2 className="font-medium">New deck</h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
            placeholder="e.g. Lecture 7: Hash tables"
            className="input"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium sm:w-48">
          Course <span className="sr-only">tag</span>
          <input
            value={courseTag}
            onChange={(e) => setCourseTag(e.target.value)}
            maxLength={50}
            placeholder="e.g. COMP 426"
            className="input"
          />
        </label>
      </div>
      <ErrorText>{formatError(createDeck.error)}</ErrorText>
      <button type="submit" disabled={createDeck.isPending} className="btn-primary self-start">
        {createDeck.isPending ? "Creating…" : "Create deck"}
      </button>
    </form>
  );
}
