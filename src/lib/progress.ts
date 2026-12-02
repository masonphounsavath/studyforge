import type { Database } from "@/lib/database.types";

/** A card is mastered once its SM-2 interval reaches this many days (matches the deck_progress view). */
export const MASTERED_INTERVAL_DAYS = 21;

export type DeckProgress = {
  total: number;
  new: number;
  learning: number;
  mastered: number;
  due: number;
};

export const EMPTY_PROGRESS: DeckProgress = { total: 0, new: 0, learning: 0, mastered: 0, due: 0 };

type ProgressRow = Database["public"]["Views"]["deck_progress"]["Row"];

export function toDeckProgress(row: ProgressRow | undefined): DeckProgress {
  if (!row) return EMPTY_PROGRESS;
  return {
    total: row.total_cards ?? 0,
    new: row.new_cards ?? 0,
    learning: row.learning_cards ?? 0,
    mastered: row.mastered_cards ?? 0,
    due: row.due_cards ?? 0,
  };
}

export function sumProgress(items: DeckProgress[]): DeckProgress {
  return items.reduce(
    (acc, p) => ({
      total: acc.total + p.total,
      new: acc.new + p.new,
      learning: acc.learning + p.learning,
      mastered: acc.mastered + p.mastered,
      due: acc.due + p.due,
    }),
    EMPTY_PROGRESS,
  );
}

/** Whole-number mastery percentage; 0 for an empty deck. */
export function masteryPercent(p: DeckProgress): number {
  return p.total === 0 ? 0 : Math.round((p.mastered / p.total) * 100);
}
