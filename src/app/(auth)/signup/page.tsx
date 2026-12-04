
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/auth";
import { signUp } from "../actions";

export default async function SignupPage() {
  if (await getUser()) redirect("/dashboard");

  return (
    <div className="relative mx-auto w-full max-w-md">

      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full bg-indigo-500/10 blur-3xl"
      />

      {/* Authentication card */}
      <div className="relative rounded-3xl border border-border bg-surface p-6 shadow-2xl shadow-black/20 sm:p-8">

        {/* Heading and branding */}
        <div className="mb-8 flex flex-col items-center text-center">

          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-400 to-violet-600 shadow-lg shadow-indigo-500/20">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6m-3-3h6" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Create your account
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            A smarter way to study starts here.
            Build better habits, one flashcard at a time.
          </p>
        </div>

        {/* Existing authentication form */}
        <AuthForm mode="signup" action={signUp} />
      </div>

      {/* Bottom tagline */}
      <p className="relative mt-6 text-center text-xs text-muted">
        Study smarter. Remember more.
      </p>
    </div>
  );
}
