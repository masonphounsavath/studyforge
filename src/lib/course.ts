/**
 * Normalizes a course tag so the same course groups together in the
 * marketplace: "comp426", "Comp 426" and " COMP  426 " all become "COMP 426".
 * Returns null for an empty tag.
 */
export function normalizeCourseTag(value: string | null | undefined): string | null {
  const tag = (value ?? "").trim().replace(/\s+/g, " ").toUpperCase();
  if (!tag) return null;
  // Put a space between a leading department code and the course number.
  return tag.replace(/^([A-Z]+)\s?(\d)/, "$1 $2");
}
