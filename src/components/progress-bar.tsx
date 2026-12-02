import type { DeckProgress } from "@/lib/progress";

// Validated with the dataviz palette checker (light on white, dark on zinc-950).
// Amber is under 3:1 on white, so every count is also printed in the legend.
const SEGMENTS = [
  { key: "mastered", label: "Mastered", fill: "bg-emerald-600 dark:bg-emerald-500" },
  { key: "learning", label: "Learning", fill: "bg-amber-500 dark:bg-amber-600" },
  { key: "new", label: "New", fill: "bg-zinc-300 dark:bg-zinc-600" },
] as const;

/**
 * Thin segmented bar (mastered / learning / new) with a legend that carries
 * every count as text, so the bar never relies on color alone.
 */
export function ProgressBar({ progress, legend = true }: { progress: DeckProgress; legend?: boolean }) {
  const { total } = progress;
  const parts = SEGMENTS.filter((s) => progress[s.key] > 0);
  const summary = SEGMENTS.map((s) => `${progress[s.key]} ${s.label.toLowerCase()}`).join(", ");

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="img"
        aria-label={total === 0 ? "No cards yet" : `${summary} of ${total} cards`}
        // The 2px gaps between parts show the page surface; the gray track only shows when empty.
        className={`flex h-2 w-full gap-0.5 overflow-hidden rounded-full ${
          total === 0 ? "bg-zinc-100 dark:bg-zinc-800" : ""
        }`}
      >
        {parts.map((s) => (
          <div
            key={s.key}
            title={`${s.label}: ${progress[s.key]} of ${total} (${Math.round((progress[s.key] / total) * 100)}%)`}
            className={`h-full first:rounded-l-full last:rounded-r-full ${s.fill}`}
            style={{ width: `${(progress[s.key] / total) * 100}%` }}
          />
        ))}
      </div>
      {legend && total > 0 && (
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          {SEGMENTS.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span aria-hidden className={`size-2 rounded-full ${s.fill}`} />
              {progress[s.key]} {s.label.toLowerCase()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
