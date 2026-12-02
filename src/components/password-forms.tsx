"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type AuthFormState, requestPasswordReset, updatePassword } from "@/app/(auth)/actions";

function FormStatus({ state }: { state: AuthFormState }) {
  return (
    <>
      {state?.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          {state.message}
        </p>
      )}
    </>
  );
}

/** Asks for an email and sends a password-reset link. */
export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, undefined);

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="email" className="input" />
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Remembered it?{" "}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

/** Sets a new password; shown after following a reset link. */
export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, undefined);

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        New password
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="input"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Confirm new password
        <input
          name="confirm"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="input"
        />
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
