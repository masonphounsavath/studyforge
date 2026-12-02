"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

/** The deck's title, with an inline Rename control for the owner. */
export function DeckTitle({ deckId, title }: { deckId: string; title: string }) {
  const trpc = useTRPC();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title);

  const update = useMutation(
    trpc.deck.update.mutationOptions({
      onSuccess: () => {
        setEditing(false);
        router.refresh();
      },
    }),
  );

  if (!editing) {
    return (
      <div className="flex min-w-0 items-baseline gap-2">
        <h1 className="text-2xl font-semibold break-words">{title}</h1>
        <button
          type="button"
          onClick={() => {
            setValue(title);
            update.reset();
            setEditing(true);
          }}
          className="shrink-0 text-sm text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Rename
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim() === title) return setEditing(false);
        update.mutate({ deckId, title: value });
      }}
      className="flex w-full flex-col gap-2 sm:max-w-md"
    >
      <label htmlFor={`title-${deckId}`} className="sr-only">
        Deck title
      </label>
      <input
        id={`title-${deckId}`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
        required
        maxLength={200}
        autoFocus
        className="input text-lg font-semibold"
      />
      <div className="flex gap-2">
        <button type="submit" disabled={update.isPending} className="btn-primary">
          {update.isPending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
          Cancel
        </button>
      </div>
      <ErrorText>{formatError(update.error)}</ErrorText>
    </form>
  );
}
