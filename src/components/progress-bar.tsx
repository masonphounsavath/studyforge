
import type { DeckProgress } from "@/lib/progress";

const SEGMENTS = [
  {
    key: "mastered",
    label: "Mastered",
    fill: "bg-emerald-600 dark:bg-emerald-500",
  },
  {
    key: "learning",
    label: "Learning",
    fill: "bg-amber-500 dark:bg-amber-600",
  },
  {
    key: "new",
    label: "New",
    fill: "bg-zinc-300 dark:bg-zinc-600",
  },
] as const;

/**
 * Segmented progress bar with a text legend.
 * Progress is never communicated through color alone.
 */
export function ProgressBar({
  progress,
  legend = true,
}: {
  progress: DeckProgress;
  legend?: boolean;
}) {
  const { total } = progress;

  const parts = SEGMENTS.filter(
    (segment) => progress[segment.key] > 0,
  );

  const summary = SEGMENTS.map(
    (segment) =>
      `${progress[segment.key]} ${segment.label.toLowerCase()}`,
  ).join(", ");

  return (
    <div className="flex flex-col gap-3">

      {/* Segmented progress bar */}
      <div
        role="img"
        aria-label={
          total === 0
            ? "No cards yet"
            : `${summary} of ${total} cards`
        }
        className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-background"
      >
        {parts.map((segment) => (
          <div
            key={segment.key}
            title={`${segment.label}: ${progress[segment.key]} of ${total} (${Math.round(
              (progress[segment.key] / total) * 100,
            )}%)`}
            className={`h-full first:rounded-l-full last:rounded-r-full ${segment.fill}`}
            style={{
              flex: `${progress[segment.key]} 1 0%`,
            }}
          />
        ))}
      </div>

      {/* Progress legend */}
      {legend && total > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {SEGMENTS.map((segment) => (
            <li
              key={segment.key}
              className="flex items-center gap-1.5 text-xs text-muted"
            >
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${segment.fill}`}
              />

              <span>
                <span className="font-semibold tabular-nums text-foreground">
                  {progress[segment.key]}
                </span>{" "}
                {segment.label.toLowerCase()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
