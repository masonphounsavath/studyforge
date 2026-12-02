import Link from "next/link";
import { AddCardForm } from "@/components/add-card-form";
import { CardItem } from "@/components/card-item";
import { DeckSharing } from "@/components/deck-sharing";
import { DeckTitle } from "@/components/deck-title";
import { DeleteDeckButton } from "@/components/delete-deck-button";
import { ProgressBar } from "@/components/progress-bar";
import { UploadPdf } from "@/components/upload-pdf";
import { getCopySource, getDeckProgress, getMyDeckWithCards } from "@/lib/data";
import { masteryPercent } from "@/lib/progress";

export default async function DeckPage({ params }: PageProps<"/decks/[deckId]">) {
  const { deckId } = await params;
  const [deck, progress, copiedFrom] = await Promise.all([
    getMyDeckWithCards(deckId),
    getDeckProgress(deckId),
    getCopySource(deckId),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <Link href="/dashboard" className="text-sm text-zinc-500 hover:underline">
          ← My decks
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <DeckTitle deckId={deck.id} title={deck.title} />
          <div className="flex items-center gap-2">
            {deck.cards.length > 0 && (
              <Link href={`/decks/${deck.id}/review`} className="btn-primary">
                Study
              </Link>
            )}
            <DeleteDeckButton deckId={deck.id} />
          </div>
        </div>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-500">
          {deck.course_tag && (
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {deck.course_tag}
            </span>
          )}
          {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
          {copiedFrom && (
            <>
              {" · "}copied from{" "}
              <Link href={`/browse/${copiedFrom.id}`} className="underline">
                {copiedFrom.title}
              </Link>
            </>
          )}
        </p>
      </div>

      {progress.total > 0 && (
        <section
          aria-label="Deck progress"
          className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span>
              <span className="font-semibold">{masteryPercent(progress)}%</span> mastered
            </span>
            <span className="text-zinc-500">
              {progress.due === 0 ? "Nothing due" : `${progress.due} due for review`}
            </span>
          </div>
          <ProgressBar progress={progress} />
        </section>
      )}

      <DeckSharing deckId={deck.id} isPublic={deck.is_public} courseTag={deck.course_tag} />

      <UploadPdf deckId={deck.id} userId={deck.owner_id} initialCardCount={deck.cards.length} />

      <AddCardForm deckId={deck.id} />

      {deck.cards.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          No cards yet. Upload a PDF or add a card by hand above.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {deck.cards.map((card, i) => (
            <CardItem key={card.id} card={card} index={i + 1} />
          ))}
        </ol>
      )}
    </main>
  );
}
