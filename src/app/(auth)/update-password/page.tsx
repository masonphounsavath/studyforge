import { redirect } from "next/navigation";
import { UpdatePasswordForm } from "@/components/password-forms";
import { getUser } from "@/lib/auth";

/** Reached from a password-reset link, which signs the person in first. */
export default async function UpdatePasswordPage() {
  if (!(await getUser())) redirect("/forgot-password?error=expired");

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Choose a new password</h1>
      <UpdatePasswordForm />
    </>
  );
}
