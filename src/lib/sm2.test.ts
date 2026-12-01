import { describe, expect, it } from "vitest";
import { DEFAULT_EASE, MIN_EASE, RATING_GRADE, RATINGS, nextDueAt, sm2 } from "./sm2";

describe("sm2", () => {
  it("schedules a new card 1 day out on a passing grade", () => {
    expect(sm2(null, 4)).toEqual({ intervalDays: 1, easeFactor: DEFAULT_EASE });
  });

  it("goes 1 → 6 → interval × ease on consecutive passes", () => {
    const first = sm2(null, 4);
    const second = sm2(first, 4);
    expect(second.intervalDays).toBe(6);
    const third = sm2(second, 4);
    expect(third.intervalDays).toBe(Math.round(6 * 2.5));
  });

  it("adjusts ease by grade: 5 raises, 4 keeps, 3 lowers", () => {
    expect(sm2(null, 5).easeFactor).toBe(2.6);
    expect(sm2(null, 4).easeFactor).toBe(2.5);
    expect(sm2(null, 3).easeFactor).toBe(2.36);
  });

  it("resets the interval to 1 day on a failing grade", () => {
    const result = sm2({ intervalDays: 30, easeFactor: 2.5 }, 2);
    expect(result.intervalDays).toBe(1);
    expect(result.easeFactor).toBe(2.18);
  });

  it("never lets ease drop below the minimum", () => {
    let state = { intervalDays: 10, easeFactor: 1.4 };
    for (let i = 0; i < 5; i++) state = sm2(state, 0);
    expect(state.easeFactor).toBe(MIN_EASE);
  });

  it("uses the new ease when growing the interval", () => {
    // 10 days at ease 2.0, graded 5 → ease 2.1 → round(10 × 2.1) = 21.
    expect(sm2({ intervalDays: 10, easeFactor: 2.0 }, 5)).toEqual({
      intervalDays: 21,
      easeFactor: 2.1,
    });
  });
});

describe("nextDueAt", () => {
  it("adds whole days", () => {
    const from = new Date("2026-12-01T12:00:00Z");
    expect(nextDueAt(from, 6).toISOString()).toBe("2026-12-07T12:00:00.000Z");
  });
});

describe("ratings", () => {
  it("maps Forgot to a failing grade and Hard/Got it to passing grades", () => {
    expect(RATING_GRADE.forgot).toBeLessThan(3);
    expect(RATING_GRADE.hard).toBe(3);
    expect(RATING_GRADE.good).toBe(4);
  });

  it("Got it grows the interval faster than Hard, and Forgot resets it", () => {
    const prev = { intervalDays: 6, easeFactor: 2.5 };
    const [forgot, hard, good] = RATINGS.map((r) => sm2(prev, RATING_GRADE[r]));
    expect(forgot.intervalDays).toBe(1);
    expect(good.intervalDays).toBeGreaterThan(hard.intervalDays);
  });
});
