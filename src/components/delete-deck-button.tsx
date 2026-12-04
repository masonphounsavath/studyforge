
"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

export function DeleteDeckButton({
  deckId,
}: {
  deckId: string;
}) {
  const trpc = useTRPC();
  const router = useRouter();

  const deleteDeck = useMutation(
    trpc.deck.delete.mutationOptions({
      onSuccess: () => {
        router.push("/dashboard");
        router.refresh();
      },
    }),
  );

  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <ConfirmDeleteButton
        label="Delete deck"
        confirmText="Delete this deck and all its cards?"
        onConfirm={() => deleteDeck.mutate({ deckId })}
        pending={deleteDeck.isPending}
      />

      <ErrorText>{formatError(deleteDeck.error)}</ErrorText>
    </div>
  );
}
