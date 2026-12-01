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
    "border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950",
  hard:
    "border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-950",
  good:
    "border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950",
};

const EMPTY_COUNTS: Record<Rating, number> = { forgot: 0, hard: 0, good: 0 };

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function ReviewSession({ deckId, cards }: { deckId: string; cards: QueueCard[] }) {
  const trpc = useTRPC();
  const [order, setOrder] = useState(cards);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [counts, setCounts] = useState(EMPTY_COUNTS);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState<Submission[]>([]);

  const submit = useMutation(trpc.review.submit.mutationOptions());
  const card = order[index];
  const done = index >= order.length;

  // Ratings save in the background so the next card appears immediately.
  // mutateAsync is used (not per-call callbacks) because those only fire for
  // the most recent call when several are in flight.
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
      setCounts((c) => ({ ...c, [rating]: c[rating] + 1 }));
      setRevealed(false);
      setIndex((i) => i + 1);
    },
    [card, revealed, save],
  );

  function toggleShuffle() {
    const next = !shuffle;
    setShuffle(next);
    // Reorder only the cards not studied yet in this session.
    const seen = order.slice(0, index);
    const seenIds = new Set(seen.map((c) => c.id));
    const remaining = cards.filter((c) => !seenIds.has(c.id));
    setOrder([...seen, ...(next ? shuffled(remaining) : remaining)]);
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

  // Keyboard: Space/Enter shows the answer, 1–3 rates it.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (done || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("button, input, textarea")) return;
      if (!revealed && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3"].includes(e.key)) {
        rate(RATINGS[Number(e.key) - 1]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, revealed, rate]);

  const saveStatus = (
    <>
      {failed.length > 0 && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          <span>
            Couldn&apos;t save {failed.length} {failed.length === 1 ? "rating" : "ratings"}.
          </span>
          <button type="button" onClick={retryFailed} className="font-medium underline">
            Retry
          </button>
        </div>
      )}
    </>
  );

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-4 rounded-lg border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <h2 className="text-xl font-semibold">Nice work</h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            You went through {order.length} {order.length === 1 ? "card" : "cards"}.
          </p>
          <ul className="flex gap-4 text-sm">
            {RATINGS.map((r) => (
              <li key={r}>
                <span className="font-semibold">{counts[r]}</span> {RATING_LABELS[r]}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={studyAgain} className="btn-primary">
              Study again
            </button>
            <Link href={`/decks/${deckId}`} className="btn-secondary">
              Back to deck
            </Link>
          </div>
          {pending > 0 && <p className="text-xs text-zinc-500">Saving…</p>}
        </div>
        {saveStatus}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>
          Card {index + 1} of {order.length}
        </span>
        <button
          type="button"
          onClick={(e) => {
            toggleShuffle();
            e.currentTarget.blur(); // so Space reveals the answer instead of re-toggling
          }}
          aria-pressed={shuffle}
          className={`rounded-md border px-2.5 py-1 text-sm ${
            shuffle
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
              : "border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          }`}
        >
          Shuffle {shuffle ? "on" : "off"}
        </button>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={order.length}
        aria-valuenow={index}
      >
        <div
          className="h-full bg-zinc-900 transition-all dark:bg-zinc-100"
          style={{ width: `${(index / order.length) * 100}%` }}
        />
      </div>

      <div className="flex min-h-64 flex-col gap-4 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">Question</p>
        <p className="text-lg break-words whitespace-pre-wrap">{card.question}</p>
        {revealed && (
          <>
            <hr className="border-zinc-200 dark:border-zinc-800" />
            <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">Answer</p>
            <p className="text-lg break-words whitespace-pre-wrap">{card.answer}</p>
          </>
        )}
      </div>

      {!revealed ? (
        <button type="button" onClick={() => setRevealed(true)} className="btn-primary self-center">
          Show answer <span className="ml-1 text-xs opacity-60">(Space)</span>
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {RATINGS.map((r, i) => (
            <button
              key={r}
              type="button"
              onClick={() => rate(r)}
              className={`rounded-md border px-3 py-2.5 font-medium ${RATING_STYLES[r]}`}
            >
              {RATING_LABELS[r]} <span className="ml-1 text-xs opacity-60">({i + 1})</span>
            </button>
          ))}
        </div>
      )}

      {saveStatus}
    </div>
  );
}
