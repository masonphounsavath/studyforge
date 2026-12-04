
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/auth";
import { signIn } from "../actions";

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const { next, error } = await searchParams;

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
              <path d="m12 2 10 5-10 5L2 7l10-5Z" />
              <path d="m2 12 10 5 10-5" />
              <path d="m2 17 10 5 10-5" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            Sign in to continue your learning journey.
          </p>
        </div>

        {/* Authentication callback message */}
        {error === "auth_callback" && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-warning/20 bg-warning/10 p-4 text-sm leading-relaxed text-warning"
          >
            <p className="mb-1 font-semibold">
              Sign-in required
            </p>

            <p>
              We couldn&apos;t sign you in automatically.
              If you just confirmed your email, sign in
              below with your email and password.
            </p>
          </div>
        )}

        {/* Existing authentication form */}
        <AuthForm
          mode="login"
          action={signIn}
          next={typeof next === "string" ? next : undefined}
        />
      </div>

      {/* Bottom tagline */}
      <p className="relative mt-6 text-center text-xs text-muted">
        Study smarter. Remember more.
      </p>
    </div>
  );
}
