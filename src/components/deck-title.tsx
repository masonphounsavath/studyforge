
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

/** The deck's title, with an inline Rename control for the owner. */
export function DeckTitle({
  deckId,
  title,
}: {
  deckId: string;
  title: string;
}) {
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
      <div className="flex min-w-0 flex-wrap items-center gap-3">

        <h1 className="min-w-0 text-3xl font-bold tracking-tight wrap-break-word sm:text-4xl">
          {title}
        </h1>

        <button
          type="button"
          onClick={() => {
            setValue(title);
            update.reset();
            setEditing(true);
          }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-primary/15 bg-primary-soft px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary"
        >
          <svg
            width="14"
            height="14"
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
      className="flex w-full max-w-xl flex-col gap-3"
    >
      <label
        htmlFor={`title-${deckId}`}
        className="text-sm font-medium text-muted"
      >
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
        className="input w-full bg-background py-3 text-xl font-semibold"
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={update.isPending}
          aria-busy={update.isPending}
          className="btn-primary"
        >
          {update.isPending ? (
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

        <span className="ml-auto text-xs text-muted">
          {value.length}/200
        </span>
      </div>

      <ErrorText>{formatError(update.error)}</ErrorText>
    </form>
  );
}
