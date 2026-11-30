import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/auth";
import { signUp } from "../actions";

export default async function SignupPage() {
  if (await getUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Create your account</h1>
      <AuthForm mode="signup" action={signUp} />
    </>
  );
}
