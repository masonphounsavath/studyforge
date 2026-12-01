import Link from "next/link";
import { ReviewSession } from "@/components/review-session";
import { getStudyCards } from "@/lib/data";

export default async function ReviewPage({ params }: PageProps<"/decks/[deckId]/review">) {
  const { deckId } = await params;
  const { deck, cards } = await getStudyCards(deckId);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <Link href={`/decks/${deckId}`} className="text-sm text-zinc-500 hover:underline">
          ← {deck.title}
        </Link>
        <h1 className="text-2xl font-semibold">Study</h1>
      </div>

      {cards.length > 0 ? (
        <ReviewSession deckId={deckId} cards={cards} />
      ) : (
        <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          This deck has no cards yet. Add some before studying.
        </p>
      )}
    </main>
  );
}
