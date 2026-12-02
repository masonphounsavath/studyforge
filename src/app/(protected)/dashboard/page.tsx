import Link from "next/link";
import { CreateDeckForm } from "@/components/create-deck-form";
import { ProgressBar } from "@/components/progress-bar";
import { getMyDecks } from "@/lib/data";
import { masteryPercent, sumProgress } from "@/lib/progress";

export default async function DashboardPage() {
  const decks = await getMyDecks();
  const overall = sumProgress(decks.map((d) => d.progress));

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold">My decks</h1>

      {overall.total > 0 && (
        <section aria-label="Your progress" className="grid gap-3 sm:grid-cols-3">
          <StatTile
            label="Due for review"
            value={overall.due}
            detail={
              overall.due === 0
                ? "None right now. Rated cards come back when they're due."
                : "Cards you're about to forget"
            }
          />
          <StatTile
            label="Mastered"
            value={`${masteryPercent(overall)}%`}
            detail={`${overall.mastered} of ${overall.total} cards`}
          />
          <StatTile
            label="Not studied yet"
            value={overall.new}
            detail={`across ${decks.length} ${decks.length === 1 ? "deck" : "decks"}`}
          />
        </section>
      )}

      <CreateDeckForm />

      {decks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          You don&apos;t have any decks yet. Create one above to get started.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <li key={deck.id}>
              <Link
                href={`/decks/${deck.id}`}
                className="flex h-full flex-col gap-3 rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium break-words">{deck.title}</span>
                  {deck.progress.due > 0 && (
                    <span
                      title="Cards due for review"
                      className="shrink-0 rounded-full bg-zinc-900 px-2 py-0.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                      {deck.progress.due} due
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-2 text-sm text-zinc-500">
                  {deck.course_tag && (
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {deck.course_tag}
                    </span>
                  )}
                  {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
                  {deck.cardCount > 0 && <> · {masteryPercent(deck.progress)}% mastered</>}
                </span>
                {deck.cardCount > 0 && (
                  <div className="mt-auto">
                    <ProgressBar progress={deck.progress} />
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function StatTile({ label, value, detail }: { label: string; value: number | string; detail: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="text-3xl font-semibold tabular-nums">{value}</span>
      <span className="text-xs text-zinc-500">{detail}</span>
    </div>
  );
}
