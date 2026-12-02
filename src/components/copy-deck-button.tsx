"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

/** Copies a public deck into your library, then opens the copy. */
export function CopyDeckButton({ deckId, label = "Copy to my decks" }: { deckId: string; label?: string }) {
  const trpc = useTRPC();
  const router = useRouter();

  const copy = useMutation(
    trpc.deck.copy.mutationOptions({
      onSuccess: ({ id }) => router.push(`/decks/${id}`),
    }),
  );

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => copy.mutate({ deckId })}
        // Stay disabled after success while the new deck page loads.
        disabled={copy.isPending || copy.isSuccess}
        className="btn-primary"
      >
        {copy.isPending || copy.isSuccess ? "Copying…" : label}
      </button>
      <ErrorText>{formatError(copy.error)}</ErrorText>
    </div>
  );
}
