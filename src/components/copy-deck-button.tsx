
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

/** Copies a public deck into your library, then opens the copy. */
export function CopyDeckButton({
  deckId,
  label = "Copy to my decks",
}: {
  deckId: string;
  label?: string;
}) {
  const trpc = useTRPC();
  const router = useRouter();

  const copy = useMutation(
    trpc.deck.copy.mutationOptions({
      onSuccess: ({ id }) => router.push(`/decks/${id}`),
    }),
  );

  const busy = copy.isPending || copy.isSuccess;

  return (
    <div className="flex w-full flex-col gap-3">
      <button
        type="button"
        onClick={() => copy.mutate({ deckId })}
        // Stay disabled while the new deck page loads.
        disabled={busy}
        aria-busy={busy}
        className="btn-primary w-full py-3.5"
      >
        {busy ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
            />

            {copy.isSuccess ? "Opening deck…" : "Copying…"}
          </>
        ) : (
          <>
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
              <rect x="8" y="8" width="13" height="13" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
            </svg>

            {label}

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </>
        )}
      </button>

      <ErrorText>{formatError(copy.error)}</ErrorText>
    </div>
  );
}
