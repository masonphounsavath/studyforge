
"use client";

import { useState } from "react";

type Props = {
  label: string;
  confirmText: string;
  onConfirm: () => void;
  pending: boolean;
};

/** Two-step inline delete confirmation. */
export function ConfirmDeleteButton({
  label,
  confirmText,
  onConfirm,
  pending,
}: Props) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={pending}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-danger/20 bg-danger/5 px-4 py-2 text-sm font-medium text-danger transition-colors hover:border-danger/40 hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6h18M8 6V3h8v3" />
          <path d="M5 6l1 15h12l1-15M10 10v7M14 10v7" />
        </svg>

        {label}
      </button>
    );
  }

  return (
    <span className="flex max-w-full flex-wrap items-center gap-3 rounded-xl border border-danger/25 bg-danger/5 p-3 text-sm">

      <span className="flex items-center gap-2 text-danger">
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
          className="shrink-0"
        >
          <path d="M10.3 3.9 2.1 18a2 2 0 0 0 1.7 3h16.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4M12 17h.01" />
        </svg>

        {confirmText}
      </span>

      <span className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          aria-busy={pending}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && (
            <span
              aria-hidden="true"
              className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
            />
          )}

          {pending ? "Deleting…" : "Yes, delete"}
        </button>

        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={pending}
          className="btn-secondary px-3 py-2"
        >
          Cancel
        </button>
      </span>
    </span>
  );
}
