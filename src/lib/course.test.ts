import { describe, expect, it } from "vitest";
import { normalizeCourseTag } from "./course";

describe("normalizeCourseTag", () => {
  it("groups spellings of the same course", () => {
    for (const v of ["comp426", "Comp 426", "  COMP   426 ", "COMP 426"]) {
      expect(normalizeCourseTag(v)).toBe("COMP 426");
    }
  });

  it("keeps tags that aren't department + number", () => {
    expect(normalizeCourseTag("Intro to Biology")).toBe("INTRO TO BIOLOGY");
    expect(normalizeCourseTag("MATH 231H")).toBe("MATH 231H");
  });

  it("returns null for empty input", () => {
    expect(normalizeCourseTag("")).toBeNull();
    expect(normalizeCourseTag("   ")).toBeNull();
    expect(normalizeCourseTag(null)).toBeNull();
  });
});
