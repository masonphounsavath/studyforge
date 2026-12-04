
import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { getUser } from "@/lib/auth";

export async function SiteHeader() {
  const user = await getUser();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex min-h-18 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

        {/* Brand and logo */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-400 to-violet-600 shadow-lg shadow-indigo-500/20 transition-transform group-hover:scale-105 motion-reduce:transform-none">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 2 10 5-10 5L2 7l10-5Z" />
              <path d="m2 12 10 5 10-5" />
              <path d="m2 17 10 5 10-5" />
            </svg>
          </div>

          <span className="text-xl font-bold tracking-tight">
            Study<span className="text-primary">Forge</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-5"
        >
          {user ? (
            <>
              {/* Dashboard */}
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="hidden sm:block"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
                Dashboard
              </Link>

              {/* Marketplace */}
              <Link
                href="/browse"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="hidden sm:block"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m16 8-2 6-6 2 2-6 6-2Z" />
                </svg>
                Browse
              </Link>

              {/* Navigation divider */}
              <div
                className="hidden h-7 w-px bg-border sm:block"
                aria-hidden="true"
              />

              {/* Sign out */}
              <form action={signOut}>
                <button
                  type="submit"
                  className="btn-secondary px-4 py-2"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-muted transition-colors hover:text-foreground"
              >
                Sign in
              </Link>

              <Link
                href="/signup"
                className="btn-primary px-4 py-2"
              >
                Get started
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
