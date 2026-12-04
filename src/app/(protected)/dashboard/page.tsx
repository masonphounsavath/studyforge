
import Link from "next/link";
import type { ReactNode } from "react";
import { CreateDeckForm } from "@/components/create-deck-form";
import { ProgressBar } from "@/components/progress-bar";
import { getMyDecks } from "@/lib/data";
import { masteryPercent, sumProgress } from "@/lib/progress";

export default async function DashboardPage() {
  const decks = await getMyDecks();
  const overall = sumProgress(decks.map((d) => d.progress));

  return (
    <main className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">

      {/* Dashboard heading */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Your learning workspace
          </p>

          <h1 className="page-title">My dashboard</h1>

          <p className="page-description">
            Every study session brings you closer to mastery.
          </p>
        </div>

        <Link href="/browse" className="btn-secondary">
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

          Explore marketplace
        </Link>
      </section>

      {/* Study statistics */}
      {overall.total > 0 && (
        <section
          aria-label="Your progress"
          className="grid gap-4 sm:grid-cols-3"
        >
          <StatTile
            label="Due for review"
            value={overall.due}
            detail={
              overall.due === 0
                ? "You're all caught up!"
                : "Cards ready for another review"
            }
            accent="text-warning"
            iconBackground="bg-warning/10"
            icon={
              <>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </>
            }
          />

          <StatTile
            label="Mastered"
            value={`${masteryPercent(overall)}%`}
            detail={`${overall.mastered} of ${overall.total} cards`}
            accent="text-success"
            iconBackground="bg-success/10"
            icon={
              <>
                <path d="M8 21h8M12 17v4" />
                <path d="M7 4h10v7a5 5 0 0 1-10 0V4Z" />
                <path d="M7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4" />
              </>
            }
          />

          <StatTile
            label="Not studied yet"
            value={overall.new}
            detail={`Across ${decks.length} ${decks.length === 1 ? "deck" : "decks"}`}
            accent="text-primary"
            iconBackground="bg-primary-soft"
            icon={
              <>
                <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                <path d="m2 12 10 5 10-5" />
                <path d="m2 17 10 5 10-5" />
              </>
            }
          />
        </section>
      )}

      {/* Create a deck */}
      <CreateDeckForm />

      {/* Existing decks */}
      <section className="flex flex-col gap-5">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">
              My decks
            </h2>

            <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
              {decks.length} {decks.length === 1 ? "deck" : "decks"}
            </span>
          </div>

          <Link
            href="/browse"
            className="flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            Browse decks
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Empty state */}
        {decks.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-input-border bg-surface/40 px-6 py-16 text-center">

            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="5" y="3" width="14" height="18" rx="2" />
                <path d="M9 8h6M9 12h6M9 16h3" />
              </svg>
            </div>

            <h3 className="text-xl font-semibold">
              Your learning journey starts here
            </h3>

            <p className="max-w-md text-sm leading-relaxed text-muted">
              You don&apos;t have any decks yet. Create your
              first deck above, upload your lecture notes,
              and start building lasting knowledge.
            </p>

            <Link href="/browse" className="btn-secondary mt-2">
              Explore public decks
            </Link>
          </div>
        ) : (

          /* Deck grid */
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {decks.map((deck) => (
              <li key={deck.id}>
                <Link
                  href={`/decks/${deck.id}`}
                  className="group flex h-full flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none sm:p-6"
                >

                  {/* Deck icon and due count */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <svg
                        width="23"
                        height="23"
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

                    {deck.progress.due > 0 && (
                      <span
                        title="Cards due for review"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-xs font-semibold text-warning"
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-warning"
                        />
                        {deck.progress.due} due
                      </span>
                    )}
                  </div>

                  {/* Deck information */}
                  <div className="flex flex-col gap-3">
                    <h3 className="text-lg leading-snug font-semibold wrap-break-word transition-colors group-hover:text-primary">
                      {deck.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2">
                      {deck.course_tag && (
                        <span className="tag wrap-break-word">
                          {deck.course_tag}
                        </span>
                      )}

                      <span className="text-xs text-muted">
                        {deck.cardCount}{" "}
                        {deck.cardCount === 1 ? "card" : "cards"}
                      </span>
                    </div>
                  </div>

                  {/* Deck progress */}
                  <div className="mt-auto flex flex-col gap-3">
                    {deck.cardCount > 0 ? (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted">
                            Mastery progress
                          </span>

                          <span className="font-semibold text-success">
                            {masteryPercent(deck.progress)}%
                          </span>
                        </div>

                        <ProgressBar progress={deck.progress} />
                      </>
                    ) : (
                      <p className="text-xs text-muted">
                        No flashcards yet. Open this deck to add some.
                      </p>
                    )}

                    {/* Deck footer */}
                    <div className="mt-2 flex items-center justify-between border-t border-border pt-4">
                      <span className="text-sm font-semibold text-primary">
                        Open deck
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
                        className="text-primary transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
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

/* Reusable statistics card */
function StatTile({
  label,
  value,
  detail,
  accent,
  iconBackground,
  icon,
}: {
  label: string;
  value: number | string;
  detail: string;
  accent: string;
  iconBackground: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">

      <div
        className={`flex size-11 items-center justify-center rounded-xl ${accent} ${iconBackground}`}
      >
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {icon}
        </svg>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted">
          {label}
        </span>

        <span
          className={`text-4xl font-bold tracking-tight tabular-nums ${accent}`}
        >
          {value}
        </span>

        <span className="text-xs leading-relaxed text-muted">
          {detail}
        </span>
      </div>
    </div>
  );
}
