
import Link from "next/link";
import type { ReactNode } from "react";
import { getPublicCourses, getPublicDecks } from "@/lib/data";

export default async function BrowsePage({
  searchParams,
}: PageProps<"/browse">) {
  const params = await searchParams;

  const course =
    typeof params.course === "string"
      ? params.course
      : undefined;

  const q =
    typeof params.q === "string"
      ? params.q.trim().slice(0, 100)
      : undefined;

  const [decks, courses] = await Promise.all([
    getPublicDecks({ course, q }),
    getPublicCourses(),
  ]);

  // Preserve the current search when switching courses.
  const hrefFor = (c?: string) => {
    const sp = new URLSearchParams();

    if (c) sp.set("course", c);
    if (q) sp.set("q", q);

    const s = sp.toString();

    return s ? `/browse?${s}` : "/browse";
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">

      {/* Marketplace hero */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-surface p-6 shadow-lg shadow-black/10 sm:p-10 lg:p-12">

        {/* Background lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-24 -z-10 size-120 rounded-full bg-indigo-500/15 blur-3xl"
        />

        <div className="flex max-w-3xl flex-col gap-5">

          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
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
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m16 8-2 6-6 2 2-6 6-2Z" />
            </svg>

            Community marketplace
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Discover. Learn.{" "}
            <span className="bg-linear-to-r from-indigo-300 to-violet-400 bg-clip-text text-transparent">
              Share.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Explore flashcard decks created by fellow students.
            Find your course, discover new study materials,
            and copy decks to your own library.
          </p>

          {/* Search form */}
          <form
            action="/browse"
            role="search"
            className="mt-3 flex flex-col gap-3 sm:flex-row"
          >
            {course && (
              <input
                type="hidden"
                name="course"
                value={course}
              />
            )}

            <label htmlFor="browse-q" className="sr-only">
              Search deck titles
            </label>

            <div className="relative min-w-0 flex-1">
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>

              <input
                id="browse-q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search deck titles..."
                maxLength={100}
                className="input w-full bg-background py-3.5 pl-12"
              />
            </div>

            <button
              type="submit"
              className="btn-primary px-7 py-3.5"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Course filters */}
      {courses.length > 0 && (
        <section className="flex flex-col gap-3">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">
            Filter by course
          </p>

          <nav
            aria-label="Filter by course"
            className="flex flex-wrap gap-2"
          >
            <CourseChip href={hrefFor()} active={!course}>
              All courses
            </CourseChip>

            {courses.map((c) => (
              <CourseChip
                key={c}
                href={hrefFor(c)}
                active={course === c}
              >
                {c}
              </CourseChip>
            ))}
          </nav>
        </section>
      )}

      {/* Search results */}
      <section className="flex flex-col gap-5">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {q ? "Search results" : "Explore decks"}
            </h2>

            <p className="mt-1 text-sm text-muted">
              {decks.length}{" "}
              {decks.length === 1 ? "deck" : "decks"} found
              {course && (
                <> in <span className="text-primary">{course}</span></>
              )}
              {q && (
                <> matching &ldquo;{q}&rdquo;</>
              )}
            </p>
          </div>

          {(course || q) && (
            <Link
              href="/browse"
              className="btn-secondary"
            >
              Clear filters
            </Link>
          )}
        </div>

        {/* Empty state */}
        {decks.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-input-border bg-surface/40 px-6 py-16 text-center">

            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4M8 11h6" />
              </svg>
            </div>

            <h3 className="text-xl font-semibold">
              {course || q
                ? "No matching decks"
                : "No public decks yet"}
            </h3>

            <p className="max-w-md text-sm leading-relaxed text-muted">
              {course || q
                ? "No public decks match your search. Try a different title or course."
                : "Be the first to contribute. Make one of your decks public to share it with other students."}
            </p>

            <Link
              href={course || q ? "/browse" : "/dashboard"}
              className="btn-primary mt-2"
            >
              {course || q ? "Clear filters" : "Go to my decks"}
            </Link>
          </div>
        ) : (

          /* Public deck grid */
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {decks.map((deck) => (
              <li key={deck.id} className="min-w-0">
                <Link
                  href={
                    deck.isMine
                      ? `/decks/${deck.id}`
                      : `/browse/${deck.id}`
                  }
                  className="group flex h-full flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none sm:p-6"
                >

                  {/* Deck icon and ownership */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                        <path d="m2 12 10 5 10-5" />
                        <path d="m2 17 10 5 10-5" />
                      </svg>
                    </div>

                    {deck.isMine ? (
                      <span className="rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
                        Yours
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-muted">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="M2 12h20" />
                          <ellipse cx="12" cy="12" rx="4" ry="10" />
                        </svg>

                        Public
                      </span>
                    )}
                  </div>

                  {/* Deck title and course */}
                  <div className="flex flex-col items-start gap-3">
                    <h3 className="max-w-full text-lg leading-snug font-semibold wrap-break-word transition-colors group-hover:text-primary">
                      {deck.title}
                    </h3>

                    {deck.course_tag && (
                      <span className="tag max-w-full wrap-break-word">
                        {deck.course_tag}
                      </span>
                    )}
                  </div>

                  {/* Author */}
                  {(deck.authorName || deck.isMine) && (
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-hover text-xs font-semibold text-primary">
                        {deck.isMine
                          ? "Y"
                          : deck.authorName?.charAt(0).toUpperCase()}
                      </span>

                      <span className="min-w-0 text-sm wrap-break-word text-muted">
                        {deck.isMine
                          ? "Your deck"
                          : `by ${deck.authorName}`}
                      </span>
                    </div>
                  )}

                  {/* Card count and preview link */}
                  <div className="mt-auto flex flex-col gap-4 border-t border-border pt-4">
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="4" y="5" width="16" height="14" rx="2" />
                        <path d="M8 10h8M8 14h5" />
                      </svg>

                      {deck.cardCount}{" "}
                      {deck.cardCount === 1 ? "flashcard" : "flashcards"}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-sm font-semibold text-primary">
                      <span>
                        {deck.isMine ? "Manage deck" : "Preview deck"}
                      </span>

                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

/* Reusable course filter */
function CourseChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`max-w-full rounded-full border px-4 py-2 text-sm font-medium wrap-break-word transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-sm"
          : "border-border bg-surface text-muted hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
      }`}
    >
      {children}
    </Link>
  );
}
