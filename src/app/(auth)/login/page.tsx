import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/auth";
import { signIn } from "../actions";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  if (await getUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Sign in to StudyForge</h1>
      {error === "auth_callback" && (
        <p role="status" className="mb-4 rounded-md bg-zinc-100 px-3 py-2 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          We couldn&apos;t sign you in automatically. If you just confirmed your email, sign in
          below with your email and password.
        </p>
      )}
      <AuthForm mode="login" action={signIn} next={typeof next === "string" ? next : undefined} />
    </>
  );
}
