import { ForgotPasswordForm } from "@/components/password-forms";

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { error } = await searchParams;

  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold">Reset your password</h1>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Enter your email and we&apos;ll send you a link to choose a new password.
      </p>
      {error === "expired" && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          That reset link is invalid or has expired. Request a new one below.
        </p>
      )}
      <ForgotPasswordForm />
    </>
  );
}
