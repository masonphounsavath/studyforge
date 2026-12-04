
import Link from "next/link";
import { ReviewSession } from "@/components/review-session";
import { getStudyCards } from "@/lib/data";

export default async function ReviewPage({
  params,
}: PageProps<"/decks/[deckId]/review">) {
  const { deckId } = await params;
  const { deck, cards } = await getStudyCards(deckId);

  return (
    <main className="relative isolate flex w-full flex-1 flex-col">

      {/* Background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.1),transparent_60%)]"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">

        {/* Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/decks/${deckId}`}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <span aria-hidden="true">←</span>
            Back to deck
          </Link>

          <span className="tag">Study mode</span>
        </div>

        {/* Page heading */}
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Study session
          </p>

          <h1 className="page-title max-w-full wrap-break-word">
            {deck.title}
          </h1>

          <p className="text-sm text-muted">
            Focus on one card at a time.
            Progress comes with practice.
          </p>

          <span className="text-xs text-muted">
            {cards.length} {cards.length === 1 ? "card" : "cards"} in this session
          </span>
        </div>

        {/* Existing study session */}
        {cards.length > 0 ? (
          <ReviewSession deckId={deckId} cards={cards} />
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-input-border bg-surface/50 px-6 py-16 text-center">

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
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <path d="M8 8h8M8 12h8M8 16h4" />
              </svg>
            </div>

            <h2 className="text-xl font-semibold">
              Nothing to study yet
            </h2>

            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Add flashcards manually or upload a PDF
              to generate your first study session.
            </p>

            <Link
              href={`/decks/${deckId}`}
              className="btn-primary mt-2"
            >
              Back to deck
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
