import Link from "next/link";
import { CreateDeckForm } from "@/components/create-deck-form";
import { getMyDecks } from "@/lib/data";

export default async function DashboardPage() {
  const decks = await getMyDecks();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold">My decks</h1>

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
                className="flex h-full flex-col gap-2 rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
              >
                <span className="font-medium">{deck.title}</span>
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
