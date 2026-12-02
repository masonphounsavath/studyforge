"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next?: string;
};

export function AuthForm({ mode, action, next }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}

      {isSignup && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Full name <span className="font-normal text-zinc-500">(optional)</span>
          <input name="fullName" type="text" autoComplete="name" className="input" />
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="email" className="input" />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        <span className="flex items-baseline justify-between">
          Password
          {!isSignup && (
            <Link href="/forgot-password" className="text-xs font-normal text-zinc-500 underline">
              Forgot password?
            </Link>
          )}
        </span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={isSignup ? "new-password" : "current-password"}
          className="input"
        />
      </label>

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

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        {isSignup ? (
          <>Already have an account? <Link href="/login" className="underline">Sign in</Link></>
        ) : (
          <>New here? <Link href="/signup" className="underline">Create an account</Link></>
        )}
      </p>
    </form>
  );
}
