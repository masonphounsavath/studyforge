
"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { QueueCard } from "@/lib/data";
import { type Rating, RATING_LABELS, RATINGS } from "@/lib/sm2";
import { useTRPC } from "@/trpc/client";

type Submission = { cardId: string; rating: Rating };

const RATING_STYLES: Record<Rating, string> = {
  forgot:
    "border-danger/25 bg-danger/5 text-danger hover:border-danger/60 hover:bg-danger/15",
  hard:
    "border-warning/25 bg-warning/5 text-warning hover:border-warning/60 hover:bg-warning/15",
  good:
    "border-success/25 bg-success/5 text-success hover:border-success/60 hover:bg-success/15",
};

const RATING_DESCRIPTIONS: Record<Rating, string> = {
  forgot: "Need more practice",
  hard: "Took some effort",
  good: "Remembered it",
};

const EMPTY_COUNTS: Record<Rating, number> = {
  forgot: 0,
  hard: 0,
  good: 0,
};

/* Original shuffle algorithm */
function shuffled<T>(items: T[]): T[] {
  const a = [...items];

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
}

/* Decorative rating icons */
function RatingIcon({ rating }: { rating: Rating }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />

      {rating === "forgot" && (
        <path d="m9 9 6 6m0-6-6 6" />
      )}

      {rating === "hard" && (
        <>
          <path d="M12 7v6" />
          <path d="M12 17h.01" />
        </>
      )}

      {rating === "good" && (
        <path d="m8 12 3 3 5-6" />
      )}
    </svg>
  );
}

export function ReviewSession({
  deckId,
  cards,
}: {
  deckId: string;
  cards: QueueCard[];
}) {
  const trpc = useTRPC();

  const [order, setOrder] = useState(cards);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [counts, setCounts] = useState(EMPTY_COUNTS);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState<Submission[]>([]);

  const submit = useMutation(
    trpc.review.submit.mutationOptions(),
  );

  const card = order[index];
  const done = index >= order.length;

  const progressPercent =
    order.length > 0
      ? Math.round((index / order.length) * 100)
      : 0;

  // Ratings save in the background so the next card
  // appears immediately.
  const save = useCallback(
    (items: Submission[]) => {
      for (const item of items) {
        setPending((n) => n + 1);

        submit
          .mutateAsync(item)
          .catch(() => setFailed((f) => [...f, item]))
          .finally(() => setPending((n) => n - 1));
      }
    },
    [submit],
  );

  const rate = useCallback(
    (rating: Rating) => {
      if (!card || !revealed) return;

      save([{ cardId: card.id, rating }]);

      setCounts((c) => ({
        ...c,
        [rating]: c[rating] + 1,
      }));

      setRevealed(false);
      setIndex((i) => i + 1);
    },
    [card, revealed, save],
  );

  function toggleShuffle() {
    const next = !shuffle;
    setShuffle(next);

    // Reorder only cards not studied yet.
    const seen = order.slice(0, index);
    const seenIds = new Set(seen.map((c) => c.id));
    const remaining = cards.filter(
      (c) => !seenIds.has(c.id),
    );

    setOrder([
      ...seen,
      ...(next ? shuffled(remaining) : remaining),
    ]);

    setRevealed(false);
  }

  function studyAgain() {
    setOrder(shuffle ? shuffled(cards) : cards);
    setIndex(0);
    setRevealed(false);
    setCounts(EMPTY_COUNTS);
  }

  function retryFailed() {
    const items = failed;
    setFailed([]);
    save(items);
  }

  // Keyboard shortcuts:
  // Space / Enter reveals the answer.
  // 1–3 rates the card.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (done || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      if (
        (e.target as HTMLElement).closest(
          "button, input, textarea",
        )
      ) {
        return;
      }

      if (
        !revealed &&
        (e.key === " " || e.key === "Enter")
      ) {
        e.preventDefault();
        setRevealed(true);
      } else if (
        revealed &&
        ["1", "2", "3"].includes(e.key)
      ) {
        rate(RATINGS[Number(e.key) - 1]);
      }
    }

    window.addEventListener("keydown", onKey);

    return () =>
      window.removeEventListener("keydown", onKey);
  }, [done, revealed, rate]);

  /* Background saving and retry feedback */
  const saveStatus = (
    <>
      {failed.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger"
        >
          <div className="flex items-center gap-2">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 7v6M12 17h.01" />
            </svg>

            <span>
              Couldn&apos;t save {failed.length}{" "}
              {failed.length === 1 ? "rating" : "ratings"}.
            </span>
          </div>

          <button
            type="button"
            onClick={retryFailed}
            className="cursor-pointer rounded-lg border border-danger/30 px-3 py-1.5 font-semibold transition-colors hover:bg-danger/10"
          >
            Retry
          </button>
        </div>
      )}
    </>
  );

  /* ========================================
     SESSION COMPLETION SCREEN
  ======================================== */

  if (done) {
    return (
      <div className="flex flex-col gap-5">

        <section className="relative isolate flex flex-col items-center gap-8 overflow-hidden rounded-3xl border border-success/20 bg-surface p-6 text-center shadow-xl shadow-black/20 sm:p-12">

          {/* Completion glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 -z-10 size-96 -translate-x-1/2 rounded-full bg-success/10 blur-3xl"
          />

          {/* Trophy icon */}
          <div className="flex size-24 items-center justify-center rounded-full border border-success/20 bg-success/10 text-success">
            <svg
              width="46"
              height="46"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 21h8M12 17v4" />
              <path d="M7 3h10v9a5 5 0 0 1-10 0V3Z" />
              <path d="M7 5H3v3a4 4 0 0 0 4 4M17 5h4v3a4 4 0 0 1-4 4" />
            </svg>
          </div>

          {/* Completion heading */}
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-success uppercase">
              Session complete
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Nice work!
            </h2>

            <p className="mt-3 leading-relaxed text-muted">
              You went through {order.length}{" "}
              {order.length === 1 ? "card" : "cards"}.
              Every review helps strengthen your memory.
            </p>
          </div>

          {/* Completed progress bar */}
          <div className="flex w-full flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">
                Session progress
              </span>

              <span className="font-semibold text-success">
                100%
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-background">
              <div className="h-full w-full rounded-full bg-linear-to-r from-emerald-500 to-emerald-300" />
            </div>
          </div>

          {/* Rating summary */}
          <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
            {RATINGS.map((r) => (
              <li
                key={r}
                className={`flex flex-col items-center gap-3 rounded-2xl border p-5 ${RATING_STYLES[r]}`}
              >
                <RatingIcon rating={r} />

                <span className="text-4xl font-bold tabular-nums">
                  {counts[r]}
                </span>

                <span className="text-sm font-semibold">
                  {RATING_LABELS[r]}
                </span>
              </li>
            ))}
          </ul>

          {/* Session actions */}
          <div className="flex w-full flex-wrap justify-center gap-3 border-t border-border pt-6">

            <button
              type="button"
              onClick={studyAgain}
              className="btn-primary w-full px-6 py-3 sm:w-auto"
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
              >
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M6.1 7a7 7 0 0 1 11.6-2L20 12M4 12l2.3 7A7 7 0 0 0 17.9 17" />
              </svg>

              Study again
            </button>

            <Link
              href={`/decks/${deckId}`}
              className="btn-secondary w-full px-6 py-3 sm:w-auto"
            >
              Back to deck
            </Link>
          </div>

          {/* Save status */}
          {pending > 0 ? (
            <p
              role="status"
              className="flex items-center gap-2 text-xs text-muted"
            >
              <span
                aria-hidden="true"
                className="size-3.5 animate-spin rounded-full border-2 border-primary/20 border-t-primary motion-reduce:animate-none"
              />
              Saving your progress…
            </p>
          ) : (
            failed.length === 0 && (
              <p
                role="status"
                className="flex items-center gap-2 text-xs text-success"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>

                Your progress has been saved.
              </p>
            )
          )}
        </section>

        {saveStatus}
      </div>
    );
  }

  /* ========================================
     ACTIVE STUDY SESSION
  ======================================== */

  return (
    <div className="flex flex-col gap-6">

      {/* Session progress panel */}
      <section
        aria-label="Session progress"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <p className="mb-1 text-xs font-semibold tracking-widest text-muted uppercase">
              Session progress
            </p>

            <p className="text-lg font-semibold tabular-nums">
              Card {index + 1}{" "}
              <span className="font-normal text-muted">
                of {order.length}
              </span>
            </p>
          </div>

          {/* Shuffle toggle */}
          <button
            type="button"
            onClick={(e) => {
              toggleShuffle();
              e.currentTarget.blur();
            }}
            aria-pressed={shuffle}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              shuffle
                ? "border-primary/40 bg-primary-soft text-primary"
                : "border-border bg-background text-muted hover:border-input-border hover:text-foreground"
            }`}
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
            >
              <path d="m18 3 3 3-3 3M18 15l3 3-3 3" />
              <path d="M3 6h3c4 0 5 12 9 12h6M3 18h3c4 0 5-12 9-12h6" />
            </svg>

            Shuffle {shuffle ? "on" : "off"}
          </button>
        </div>

        {/* Progress bar */}
        <div
          role="progressbar"
          aria-label="Cards reviewed"
          aria-valuemin={0}
          aria-valuemax={order.length}
          aria-valuenow={index}
          className="h-2.5 w-full overflow-hidden rounded-full bg-background"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-indigo-400 to-violet-400 transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{
              width: `${(index / order.length) * 100}%`,
            }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted">
          <span>{index} cards reviewed</span>

          <span className="font-medium text-primary tabular-nums">
            {progressPercent}% complete
          </span>
        </div>
      </section>

      {/* Main flashcard */}
      <section className="relative isolate flex min-h-80 flex-col gap-6 overflow-hidden rounded-3xl border border-primary/20 bg-surface p-6 shadow-xl shadow-black/20 sm:min-h-96 sm:p-10">

        {/* Decorative card lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 -z-10 size-80 rounded-full bg-indigo-500/10 blur-3xl"
        />

        {/* Flashcard header */}
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-primary/20 bg-primary-soft px-4 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase">
            Question
          </span>

          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-muted"
          >
            <path d="m12 2 10 5-10 5L2 7l10-5Z" />
            <path d="m2 12 10 5 10-5" />
            <path d="m2 17 10 5 10-5" />
          </svg>
        </div>

        {/* Question text */}
        <div className="flex flex-1 items-center justify-center py-8">
          <p className="w-full text-center text-2xl leading-relaxed font-semibold whitespace-pre-wrap wrap-break-word sm:text-3xl">
            {card.question}
          </p>
        </div>

        {/* Answer reveal */}
        {revealed ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-success/15 bg-background p-5 sm:p-7">

            <span className="text-xs font-semibold tracking-widest text-success uppercase">
              Answer
            </span>

            <p className="text-lg leading-relaxed whitespace-pre-wrap wrap-break-word text-slate-200 sm:text-xl">
              {card.answer}
            </p>
          </div>
        ) : (
          <p className="text-center text-xs leading-relaxed text-muted">
            Try recalling the answer before revealing it.
          </p>
        )}
      </section>

      {/* Answer and rating controls */}
      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="btn-primary w-full py-4 text-base"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>

          Show answer

          <kbd className="ml-2 hidden rounded-md border border-primary-foreground/20 bg-primary-foreground/10 px-2 py-1 font-sans text-xs sm:inline">
            Space
          </kbd>
        </button>
      ) : (
        <div className="flex flex-col gap-4">

          <p className="text-center text-sm font-medium text-muted">
            How well did you remember?
          </p>

          {/* Difficulty buttons */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {RATINGS.map((r, i) => (
              <button
                key={r}
                type="button"
                onClick={() => rate(r)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-5 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none sm:gap-3 sm:p-6 ${RATING_STYLES[r]}`}
              >
                <RatingIcon rating={r} />

                <span className="text-sm font-semibold sm:text-lg">
                  {RATING_LABELS[r]}
                </span>

                <span className="hidden text-xs text-muted sm:block">
                  {RATING_DESCRIPTIONS[r]}
                </span>

                <kbd className="rounded-md border border-current/20 bg-background px-2 py-1 font-mono text-xs">
                  {i + 1}
                </kbd>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Keyboard shortcut guide */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-2 text-xs text-muted">
        <div className="flex items-center gap-2">
          <kbd className="rounded-md border border-input-border bg-surface px-2 py-1 font-sans">
            Space
          </kbd>

          Reveal answer
        </div>

        <div className="flex items-center gap-2">
          <kbd className="rounded-md border border-input-border bg-surface px-2 py-1 font-mono">
            1
          </kbd>

          <kbd className="rounded-md border border-input-border bg-surface px-2 py-1 font-mono">
            2
          </kbd>

          <kbd className="rounded-md border border-input-border bg-surface px-2 py-1 font-mono">
            3
          </kbd>

          Rate card
        </div>
      </div>

      {/* Background saving indicator */}
      {pending > 0 && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 text-xs text-muted"
        >
          <span
            aria-hidden="true"
            className="size-3 animate-spin rounded-full border-2 border-primary/20 border-t-primary motion-reduce:animate-none"
          />

          Saving progress in the background…
        </p>
      )}

      {saveStatus}
    </div>
  );
}
