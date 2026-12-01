/**
 * SM-2 spaced-repetition scheduling (SuperMemo 2, Wozniak 1987).
 *
 * Pure functions with no I/O. Students rate cards with three buttons; each
 * rating maps to an SM-2 grade (0–5), which is what review_logs stores.
 */

export const MIN_EASE = 1.3;
export const DEFAULT_EASE = 2.5;

export const RATINGS = ["forgot", "hard", "good"] as const;
export type Rating = (typeof RATINGS)[number];

/** SM-2 grade for each rating. Below 3 counts as forgotten and resets the interval. */
export const RATING_GRADE: Record<Rating, number> = {
  forgot: 2, // wrong, but a smaller ease penalty than 0–1
  hard: 3, // recalled with effort; ease goes down a little
  good: 4, // recalled; ease stays the same
};

export const RATING_LABELS: Record<Rating, string> = {
  forgot: "Forgot",
  hard: "Hard",
  good: "Got it",
};

/** A card's scheduling state after its latest review; null if it's never been reviewed. */
export type Sm2State = { intervalDays: number; easeFactor: number } | null;

export type Sm2Result = { intervalDays: number; easeFactor: number };

/**
 * Computes the next interval and ease factor from the previous state and a
 * 0–5 recall grade (below 3 means the card was forgotten).
 *
 * The schema doesn't store SM-2's repetition count, so it is inferred from the
 * previous interval: no state → first review, 1 day → second, longer → later.
 * One difference from textbook SM-2: after a lapse (interval reset to 1), the
 * next successful review goes straight to 6 days instead of 1 day.
 */
export function sm2(prev: Sm2State, grade: number): Sm2Result {
  const prevEase = prev?.easeFactor ?? DEFAULT_EASE;
  const easeFactor = Math.max(
    MIN_EASE,
    round2(prevEase + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))),
  );

  if (grade < 3) return { intervalDays: 1, easeFactor };

  let intervalDays: number;
  if (!prev) intervalDays = 1;
  else if (prev.intervalDays <= 1) intervalDays = 6;
  else intervalDays = Math.round(prev.intervalDays * easeFactor);

  return { intervalDays, easeFactor };
}

/** Due date for a review made at `from` with the given interval. */
export function nextDueAt(from: Date, intervalDays: number): Date {
  return new Date(from.getTime() + intervalDays * 24 * 60 * 60 * 1000);
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
