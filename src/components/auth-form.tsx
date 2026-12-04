
"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next?: string;
};

export function AuthForm({ mode, action, next }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [showPassword, setShowPassword] = useState(false);

  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="flex w-full flex-col gap-5">

      {/* Preserve redirect destination */}
      {next && (
        <input type="hidden" name="next" value={next} />
      )}

      {/* Full name — signup only */}
      {isSignup && (
        <label className="flex flex-col gap-2 text-sm font-medium">
          <span>
            Full name{" "}
            <span className="text-xs font-normal text-muted">
              (optional)
            </span>
          </span>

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
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>

            <input
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              className="input w-full bg-background py-3 pl-11"
            />
          </div>
        </label>
      )}

      {/* Email address */}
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

      {/* Password */}
      <div className="flex flex-col gap-2">

        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="auth-password"
            className="text-sm font-medium"
          >
            Password
          </label>

          {!isSignup && (
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
            >
              Forgot password?
            </Link>
          )}
        </div>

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
            id="auth-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={6}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder="Enter your password"
            aria-describedby={isSignup ? "password-hint" : undefined}
            className="input w-full bg-background py-3 pr-12 pl-11"
          />

          {/* Show / hide password */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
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

              {showPassword && <path d="m3 3 18 18" />}
            </svg>
          </button>
        </div>

        {isSignup && (
          <p id="password-hint" className="text-xs text-muted">
            Must contain at least 6 characters.
          </p>
        )}
      </div>

      {/* Error message */}
      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger"
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v6M12 17h.01" />
          </svg>

          <p>{state.error}</p>
        </div>
      )}

      {/* Success message */}
      {state?.message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-success/20 bg-success/10 p-4 text-sm text-success"
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m8 12 3 3 5-6" />
          </svg>

          <p>{state.message}</p>
        </div>
      )}

      {/* Submit button */}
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
            {isSignup ? "Creating account..." : "Signing in..."}
          </>
        ) : (
          <>
            {isSignup ? "Create account" : "Sign in"}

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

      {/* Switch authentication mode */}
      <div className="mt-1 border-t border-border pt-5">
        <p className="text-center text-sm text-muted">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to StudyForge?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
              >
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
