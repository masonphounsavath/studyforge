
import type { ReactNode } from "react";

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;

  return (
    <div
      role="alert"
      className="flex w-full items-start gap-3 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm leading-relaxed text-danger"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 7v6M12 17h.01" />
      </svg>

      <div className="min-w-0 wrap-break-word">
        {children}
      </div>
    </div>
  );
}
