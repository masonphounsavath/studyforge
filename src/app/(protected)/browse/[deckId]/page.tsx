
import Link from "next/link";
import { redirect } from "next/navigation";
import { CopyDeckButton } from "@/components/copy-deck-button";
import { getPublicDeck } from "@/lib/data";

const COPY_BENEFITS = [
  "Study at your own pace",
  "Edit your own flashcards",
  "Track your personal progress",
  "Keep the original deck unchanged",
];

export default async function PublicDeckPage({
  params,
}: PageProps<"/browse/[deckId]">) {
  const { deckId } = await params;
  const deck = await getPublicDeck(deckId);

  // Your own public deck: manage it from its normal page.
  if (deck.isMine) redirect(`/decks/${deck.id}`);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">

      {/* Back navigation */}
      <Link
        href="/browse"
        className="flex w-fit items-center gap-2 py-2 text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <span aria-hidden="true">←</span>
        Browse decks
      </Link>

      {/* Public deck heading */}
      <section className="flex flex-col gap-5 border-b border-border pb-8">

        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          <svg
            width="17"
            height="17"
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

          Community deck
        </div>

        <h1 className="page-title max-w-full wrap-break-word">
          {deck.title}
        </h1>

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

          {deck.authorName && (
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                {deck.authorName.charAt(0).toUpperCase()}
              </span>

              <span className="min-w-0 wrap-break-word">
                by {deck.authorName}
              </span>
            </span>
          )}
        </div>
      </section>

      {/* Two-column layout */}
      <div className="grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">

        {/* Copy deck panel */}
        <aside
          aria-label="Copy this deck"
          className="relative isolate flex min-w-0 flex-col gap-6 overflow-hidden rounded-2xl border border-primary/20 bg-surface p-6 shadow-sm lg:sticky lg:top-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 -z-10 size-64 rounded-full bg-indigo-500/10 blur-3xl"
          />

          {/* Copy icon */}
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <svg
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="8" y="8" width="13" height="13" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
            </svg>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Make it yours
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Copy this deck into your personal library
              and start making progress on your own terms.
            </p>
          </div>

          {/* Copy benefits */}
          <ul className="flex flex-col gap-4">
            {COPY_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-3 text-sm text-slate-300"
              >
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
                  className="shrink-0 text-success"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m8 12 3 3 5-6" />
                </svg>

                {benefit}
              </li>
            ))}
          </ul>

          {/* Copy actions */}
          <div className="flex flex-col gap-3 border-t border-border pt-5">
            {deck.myCopyId ? (
              <>
                <div
                  role="status"
                  className="rounded-xl border border-success/20 bg-success/10 p-4 text-sm leading-relaxed text-success"
                >
                  You already have a copy of this deck.
                </div>

                <Link
                  href={`/decks/${deck.myCopyId}`}
                  className="btn-primary w-full py-3"
                >
                  Open my copy
                  <span aria-hidden="true">→</span>
                </Link>

                <CopyDeckButton
                  deckId={deck.id}
                  label="Make another copy"
                />
              </>
            ) : (
              <CopyDeckButton deckId={deck.id} />
            )}
          </div>

          <p className="text-xs leading-relaxed text-muted">
            Changes to your copy won&apos;t affect the
            original deck or its creator.
          </p>
        </aside>

        {/* Read-only flashcard collection */}
        <section className="flex min-w-0 flex-col gap-5">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Flashcard preview
              </h2>

              <p className="mt-1 text-sm text-muted">
                Explore the material before copying.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>

              Read-only
            </span>
          </div>

          {/* Empty deck */}
          {deck.cards.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-input-border bg-surface/40 px-6 py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <svg
                  width="27"
                  height="27"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <rect x="4" y="3" width="16" height="18" rx="2" />
                  <path d="M8 8h8M8 12h8" />
                </svg>
              </div>

              <h3 className="font-semibold">
                No flashcards yet
              </h3>

              <p className="text-sm text-muted">
                This deck has no cards yet.
              </p>
            </div>
          ) : (
            <ol className="flex flex-col gap-4">
              {deck.cards.map((card, i) => (
                <li
                  key={card.id}
                  className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
                >

                  {/* Card number */}
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <span className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-muted">
                      #{String(i + 1).padStart(2, "0")}
                    </span>

                    <span className="text-xs text-muted">
                      Preview
                    </span>
                  </div>

                  {/* Question and answer */}
                  <dl className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <dt className="text-xs font-semibold tracking-widest text-primary uppercase">
                        Question
                      </dt>

                      <dd className="text-lg leading-relaxed font-semibold whitespace-pre-wrap wrap-break-word">
                        {card.question}
                      </dd>
                    </div>

                    <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4">
                      <dt className="text-xs font-semibold tracking-widest text-muted uppercase">
                        Answer
                      </dt>

                      <dd className="text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-slate-300">
                        {card.answer}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}
