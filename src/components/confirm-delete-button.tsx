"use client";

import { useState } from "react";

type Props = {
  label: string;
  confirmText: string;
  onConfirm: () => void;
  pending: boolean;
};

/** Two-step inline delete: first click asks for confirmation, second deletes. */
export function ConfirmDeleteButton({ label, confirmText, onConfirm, pending }: Props) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="text-sm text-red-600 underline dark:text-red-400"
      >
        {label}
      </button>
    );
  }

  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="text-zinc-600 dark:text-zinc-400">{confirmText}</span>
      <button
        type="button"
        onClick={onConfirm}
        disabled={pending}
        className="rounded-md bg-red-600 px-2 py-1 font-medium text-white hover:bg-red-700 disabled:opacity-60"
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="underline"
      >
        Cancel
      </button>
    </span>
  );
}
