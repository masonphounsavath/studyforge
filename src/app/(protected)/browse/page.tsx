import Link from "next/link";
import { getPublicCourses, getPublicDecks } from "@/lib/data";

export default async function BrowsePage({ searchParams }: PageProps<"/browse">) {
  const params = await searchParams;
  const course = typeof params.course === "string" ? params.course : undefined;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : undefined;

  const [decks, courses] = await Promise.all([
    getPublicDecks({ course, q }),
    getPublicCourses(),
  ]);

  const hrefFor = (c?: string) => {
    const sp = new URLSearchParams();
    if (c) sp.set("course", c);
    if (q) sp.set("q", q);
    const s = sp.toString();
    return s ? `/browse?${s}` : "/browse";
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Browse decks</h1>
        <p className="text-sm text-zinc-500">
          Decks classmates have made public. Copy one to study it and track your own progress.
        </p>
      </div>

      <form action="/browse" className="flex gap-2" role="search">
        {course && <input type="hidden" name="course" value={course} />}
        <label htmlFor="browse-q" className="sr-only">
          Search deck titles
        </label>
        <input
          id="browse-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search deck titles"
          maxLength={100}
          className="input min-w-0 flex-1"
        />
        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      {courses.length > 0 && (
        <nav aria-label="Filter by course" className="flex flex-wrap gap-2">
          <CourseChip href={hrefFor()} active={!course}>
            All courses
          </CourseChip>
          {courses.map((c) => (
            <CourseChip key={c} href={hrefFor(c)} active={course === c}>
              {c}
            </CourseChip>
          ))}
        </nav>
      )}

      {decks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          {course || q
            ? "No public decks match. Try a different course or search."
            : "No public decks yet. Make one of your decks public from its page to share it."}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <li key={deck.id}>
              <Link
                href={deck.isMine ? `/decks/${deck.id}` : `/browse/${deck.id}`}
                className="flex h-full flex-col gap-2 rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium break-words">{deck.title}</span>
                  {deck.isMine && (
                    <span className="shrink-0 rounded-full border border-zinc-300 px-2 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                      Yours
                    </span>
                  )}
                </div>
                {deck.authorName && !deck.isMine && (
                  <span className="text-sm text-zinc-500">by {deck.authorName}</span>
                )}
                <span className="mt-auto flex items-center gap-2 text-sm text-zinc-500">
                  {deck.course_tag && (
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {deck.course_tag}
                    </span>
                  )}
                  {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function CourseChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full border px-3 py-1 text-sm ${
        active
          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
          : "border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      }`}
    >
      {children}
    </Link>
  );
}
