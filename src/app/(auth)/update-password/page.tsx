
import { redirect } from "next/navigation";
import { UpdatePasswordForm } from "@/components/password-forms";
import { getUser } from "@/lib/auth";

/** Reached from a password-reset link, which signs the person in first. */
export default async function UpdatePasswordPage() {
  if (!(await getUser())) {
    redirect("/forgot-password?error=expired");
  }

  return (
    <div className="relative mx-auto w-full max-w-md">

      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full bg-indigo-500/10 blur-3xl"
      />

      {/* Authentication card */}
      <div className="relative rounded-3xl border border-border bg-surface p-6 shadow-2xl shadow-black/20 sm:p-8">

        {/* Heading */}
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
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Set a new password
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            Choose a new password to secure your
            StudyForge account and get back to studying.
          </p>
        </div>

        <UpdatePasswordForm />
      </div>

      {/* Tagline */}
      <p className="relative mt-6 text-center text-xs text-muted">
        Study smarter. Remember more.
      </p>
    </div>
  );
}
