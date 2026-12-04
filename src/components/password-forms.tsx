
"use client";

import Link from "next/link";
import { useActionState, useState, useId } from "react";
import {
  type AuthFormState,
  requestPasswordReset,
  updatePassword,
} from "@/app/(auth)/actions";

/* Form feedback messages */
function FormStatus({ state }: { state: AuthFormState }) {
  return (
    <>
      {state?.error && (
        <p
          role="alert"
          className="rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm leading-relaxed text-danger"
        >
          {state.error}
        </p>
      )}

      {state?.message && (
        <p
          role="status"
          className="rounded-xl border border-success/20 bg-success/10 p-4 text-sm leading-relaxed text-success"
        >
          {state.message}
        </p>
      )}
    </>
  );
}

/* Reusable submit button */
function SubmitButton({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="btn-primary mt-1 w-full py-3.5"
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
          />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}

          <svg
            width="17"
            height="17"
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
  );
}

/* Reusable password input with visibility toggle */
function PasswordField({
  name,
  label,
  showHint = false,
}: {
  name: string;
  label: string;
  showHint?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>

      <div className="relative">
        {/* Lock icon */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
        >
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>

        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required
          minLength={6}
          autoComplete="new-password"
          placeholder={name === "confirm" ? "Confirm your password" : "Enter new password"}
          aria-describedby={showHint ? `${id}-hint` : undefined}
          className="input w-full bg-background py-3 pr-12 pl-11"
        />

        {/* Password visibility */}
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      </div>

      {showHint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          Must contain at least 6 characters.
        </p>
      )}
    </div>
  );
}

/* Request a password reset email */
export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    undefined,
  );

  return (
    <form action={formAction} className="flex w-full flex-col gap-5">

      <label className="flex flex-col gap-2 text-sm font-medium">
        Email address

        <div className="relative">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>

          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="input w-full bg-background py-3 pl-11"
          />
        </div>
      </label>

      <FormStatus state={state} />

      <SubmitButton
        pending={pending}
        label="Send reset link"
        pendingLabel="Sending reset link..."
      />

      {/* Return to login */}
      <div className="mt-1 border-t border-border pt-5">
        <Link
          href="/login"
          className="flex items-center justify-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
        >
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
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>

          Back to sign in
        </Link>
      </div>
    </form>
  );
}

/* Set a new password after following a reset link */
export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePassword,
    undefined,
  );

  return (
    <form action={formAction} className="flex w-full flex-col gap-5">

      <PasswordField
        name="password"
        label="New password"
        showHint
      />

      <PasswordField
        name="confirm"
        label="Confirm new password"
      />

      <FormStatus state={state} />

      <SubmitButton
        pending={pending}
        label="Save new password"
        pendingLabel="Saving password..."
      />
    </form>
  );
}
