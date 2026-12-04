
import { ForgotPasswordForm } from "@/components/password-forms";

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  const { error } = await searchParams;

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
              <circle cx="7.5" cy="15.5" r="5.5" />
              <path d="m11.4 11.6 9.1-9.1 1 1v4l-2 2h-3v3h-3" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Forgot password?
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            Enter your email and we&apos;ll send you a
            link to reset your password.
          </p>
        </div>

        {/* Expired or invalid reset link */}
        {error === "expired" && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm leading-relaxed text-danger"
          >
            <p className="mb-1 font-semibold">
              Reset link expired
            </p>

            <p>
              That reset link is invalid or has expired.
              Request a new one below.
            </p>
          </div>
        )}

        <ForgotPasswordForm />
      </div>

      {/* Tagline */}
      <p className="relative mt-6 text-center text-xs text-muted">
        Study smarter. Remember more.
      </p>
    </div>
  );
}
