import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, masteryPercent, sumProgress, toDeckProgress } from "./progress";

describe("progress", () => {
  it("maps a deck_progress row, treating nulls as zero", () => {
    expect(
      toDeckProgress({
        deck_id: "d",
        owner_id: "u",
        total_cards: 10,
        new_cards: 4,
        learning_cards: 3,
        mastered_cards: 3,
        due_cards: null,
      }),
    ).toEqual({ total: 10, new: 4, learning: 3, mastered: 3, due: 0 });
    expect(toDeckProgress(undefined)).toEqual(EMPTY_PROGRESS);
  });

  it("sums progress across decks", () => {
    const a = { total: 10, new: 4, learning: 3, mastered: 3, due: 2 };
    const b = { total: 5, new: 0, learning: 1, mastered: 4, due: 1 };
    expect(sumProgress([a, b])).toEqual({ total: 15, new: 4, learning: 4, mastered: 7, due: 3 });
    expect(sumProgress([])).toEqual(EMPTY_PROGRESS);
  });

  it("rounds mastery to a whole percent and handles empty decks", () => {
    expect(masteryPercent({ ...EMPTY_PROGRESS, total: 3, mastered: 1 })).toBe(33);
    expect(masteryPercent(EMPTY_PROGRESS)).toBe(0);
  });
});
