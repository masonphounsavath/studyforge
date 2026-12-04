
import Link from "next/link";
import { AddCardForm } from "@/components/add-card-form";
import { CardItem } from "@/components/card-item";
import { DeckSharing } from "@/components/deck-sharing";
import { DeckTitle } from "@/components/deck-title";
import { DeleteDeckButton } from "@/components/delete-deck-button";
import { ProgressBar } from "@/components/progress-bar";
import { UploadPdf } from "@/components/upload-pdf";
import {
  getCopySource,
  getDeckProgress,
  getMyDeckWithCards,
} from "@/lib/data";
import { masteryPercent } from "@/lib/progress";

export default async function DeckPage({
  params,
}: PageProps<"/decks/[deckId]">) {
  const { deckId } = await params;

  const [deck, progress, copiedFrom] = await Promise.all([
    getMyDeckWithCards(deckId),
    getDeckProgress(deckId),
    getCopySource(deckId),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">

      {/* Back navigation */}
      <Link
        href="/dashboard"
        className="flex w-fit items-center gap-2 rounded-lg py-2 text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <span aria-hidden="true">←</span>
        My decks
      </Link>

      {/* Deck heading */}
      <section className="flex flex-col gap-5 border-b border-border pb-8">

        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          Your study material
        </p>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <DeckTitle deckId={deck.id} title={deck.title} />
          </div>

          {deck.cards.length > 0 && (
            <Link
              href={`/decks/${deck.id}/review`}
              className="btn-primary px-6 py-3 text-base"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m8 5 12 7-12 7V5Z" />
              </svg>

              Start studying
            </Link>
          )}
        </div>

        {/* Deck metadata */}
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          {deck.course_tag && (
            <span className="tag max-w-full wrap-break-word">
              {deck.course_tag}
            </span>
          )}

          <span>
            {deck.cards.length}{" "}
            {deck.cards.length === 1 ? "flashcard" : "flashcards"}
          </span>

          <span className="text-muted">·</span>

          <span>
            {deck.is_public ? "Public deck" : "Private deck"}
          </span>

          {copiedFrom && (
            <span className="max-w-full wrap-break-word">
              Copied from{" "}
              <Link
                href={`/browse/${copiedFrom.id}`}
                className="font-medium text-primary hover:underline"
              >
                {copiedFrom.title}
              </Link>
            </span>
          )}
        </div>
      </section>

      {/* Main two-column layout */}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">

        {/* LEFT COLUMN — Flashcard management */}
        <div className="flex min-w-0 flex-col gap-8">

          <AddCardForm deckId={deck.id} />

          {/* Flashcard collection */}
          <section className="flex flex-col gap-5">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold tracking-tight">
                  Flashcards
                </h2>

                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
                  {deck.cards.length}
                </span>
              </div>

              <a
                href="#pdf-generation"
                className="text-sm font-medium text-primary hover:underline"
              >
                Generate with AI
              </a>
            </div>

            {/* Empty state */}
            {deck.cards.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-input-border bg-surface/40 px-6 py-16 text-center">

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

                <h3 className="text-lg font-semibold">
                  No flashcards yet
                </h3>

                <p className="max-w-sm text-sm leading-relaxed text-muted">
                  Add your first flashcard manually or upload
                  a PDF and let StudyForge generate cards for you.
                </p>

                <a
                  href="#pdf-generation"
                  className="btn-secondary mt-2"
                >
                  Generate from a PDF
                </a>
              </div>
            ) : (
              <ol className="flex flex-col gap-4">
                {deck.cards.map((card, i) => (
                  <CardItem
                    key={card.id}
                    card={card}
                    index={i + 1}
                  />
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN — Progress and deck tools */}
        <aside
          aria-label="Deck tools and settings"
          className="flex min-w-0 flex-col gap-5"
        >

          {/* Deck progress */}
          {progress.total > 0 && (
            <section
              aria-label="Deck progress"
              className="surface-card flex flex-col gap-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-success/10 text-success">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 3v18h18" />
                    <path d="m7 14 5-5 4 4 5-7" />
                  </svg>
                </div>

                <div>
                  <h2 className="section-title">Deck progress</h2>
                  <p className="mt-1 text-xs text-muted">
                    Track your learning
                  </p>
                </div>
              </div>

              <div>
                <p className="text-4xl font-bold tracking-tight text-success tabular-nums">
                  {masteryPercent(progress)}%
                </p>

                <p className="mt-1 text-sm text-muted">
                  {progress.mastered} of {progress.total} cards mastered
                </p>
              </div>

              <ProgressBar progress={progress} />

              <div className="flex items-center gap-2 border-t border-border pt-4 text-sm">
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${
                    progress.due > 0 ? "bg-warning" : "bg-success"
                  }`}
                />

                <span className={progress.due > 0 ? "text-warning" : "text-muted"}>
                  {progress.due === 0
                    ? "Nothing due for review"
                    : `${progress.due} due for review`}
                </span>
              </div>
            </section>
          )}

          {/* AI generation */}
          <div id="pdf-generation" className="scroll-mt-28">
            <UploadPdf
              deckId={deck.id}
              userId={deck.owner_id}
              initialCardCount={deck.cards.length}
            />
          </div>

          {/* Sharing settings */}
          <DeckSharing
            deckId={deck.id}
            isPublic={deck.is_public}
            courseTag={deck.course_tag}
          />

          {/* Danger zone */}
          <section className="flex flex-col gap-4 rounded-2xl border border-danger/20 bg-danger/5 p-5 sm:p-6">
            <div>
              <h2 className="font-semibold text-danger">
                Danger zone
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted">
                Permanently delete this deck and all of its
                flashcards. This action cannot be undone.
              </p>
            </div>

            <DeleteDeckButton deckId={deck.id} />
          </section>
        </aside>
      </div>
    </main>
  );
}
