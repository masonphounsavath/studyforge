import Link from "next/link";
import { redirect } from "next/navigation";
import { CopyDeckButton } from "@/components/copy-deck-button";
import { getPublicDeck } from "@/lib/data";

export default async function PublicDeckPage({ params }: PageProps<"/browse/[deckId]">) {
  const { deckId } = await params;
  const deck = await getPublicDeck(deckId);

  // Your own public deck: manage it from its normal page.
  if (deck.isMine) redirect(`/decks/${deck.id}`);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <Link href="/browse" className="text-sm text-zinc-500 hover:underline">
          ← Browse decks
        </Link>
        <h1 className="text-2xl font-semibold break-words">{deck.title}</h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
          {deck.course_tag && (
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {deck.course_tag}
            </span>
          )}
          {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
          {deck.authorName && <> · by {deck.authorName}</>}
        </p>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        {deck.myCopyId ? (
          <>
            <p className="text-sm">You already have a copy of this deck.</p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/decks/${deck.myCopyId}`} className="btn-primary">
                Open my copy
              </Link>
              <CopyDeckButton deckId={deck.id} label="Make another copy" />
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-zinc-500">
              Copying adds this deck to your decks so you can study it, edit the cards, and track
              your progress. Changes you make won&apos;t affect the original.
            </p>
            <CopyDeckButton deckId={deck.id} />
          </>
        )}
      </div>

      {deck.cards.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          This deck has no cards yet.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {deck.cards.map((card, i) => (
            <li key={card.id} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <p className="mb-2 text-xs text-zinc-500">#{i + 1}</p>
              <p className="font-medium break-words whitespace-pre-wrap">{card.question}</p>
              <p className="mt-2 break-words whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
                {card.answer}
              </p>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
