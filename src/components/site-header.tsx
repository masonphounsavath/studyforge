import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { getUser } from "@/lib/auth";

export async function SiteHeader() {
  const user = await getUser();

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-semibold tracking-tight">
          StudyForge
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <Link href="/dashboard" className="hover:underline">
                Dashboard
              </Link>
              <Link href="/browse" className="hover:underline">
                Browse
              </Link>
              <form action={signOut}>
                <button type="submit" className="btn-secondary py-1.5">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary py-1.5">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
