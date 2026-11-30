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
        <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          That confirmation link is invalid or expired. Please sign in or sign up again.
        </p>
      )}
      <AuthForm mode="login" action={signIn} next={typeof next === "string" ? next : undefined} />
    </>
  );
}
