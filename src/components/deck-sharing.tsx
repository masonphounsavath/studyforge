
"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

/** Owner controls for course tags and marketplace visibility. */
export function DeckSharing({
  deckId,
  isPublic,
  courseTag,
}: {
  deckId: string;
  isPublic: boolean;
  courseTag: string | null;
}) {
  const trpc = useTRPC();
  const router = useRouter();
  const [course, setCourse] = useState(courseTag ?? "");

  const update = useMutation(
    trpc.deck.update.mutationOptions({
      onSuccess: (deck) => {
        setCourse(deck.course_tag ?? "");
        router.refresh();
      },
    }),
  );

  const courseChanged = (course.trim() || null) !== courseTag;

  return (
    <section
      aria-label="Sharing"
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >

      {/* Section heading */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.7 10.5 6.6-4M8.7 13.5l6.6 4" />
          </svg>
        </div>

        <div>
          <h2 className="section-title">
            Sharing &amp; visibility
          </h2>

          <p className="mt-1 text-xs text-muted">
            Manage who can access your deck.
          </p>
        </div>
      </div>

      {/* Privacy settings */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={isPublic ? "text-success" : "text-primary"}
            >
              {isPublic ? (
                <>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <ellipse cx="12" cy="12" rx="4" ry="10" />
                </>
              ) : (
                <>
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </>
              )}
            </svg>

            <h3 className="text-sm font-semibold">
              {isPublic ? "Public deck" : "Private deck"}
            </h3>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isPublic
                ? "bg-success/10 text-success"
                : "bg-primary-soft text-primary"
            }`}
          >
            {isPublic ? "Public" : "Private"}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-muted">
          {isPublic ? (
            <>
              Anyone signed in can find this deck in{" "}
              <Link
                href="/browse"
                className="font-medium text-primary hover:underline"
              >
                Browse
              </Link>{" "}
              and copy it. Your study progress stays private.
            </>
          ) : (
            "Only you can see this deck."
          )}
        </p>

        <button
          type="button"
          onClick={() =>
            update.mutate({ deckId, isPublic: !isPublic })
          }
          disabled={update.isPending}
          className={`self-start ${
            isPublic ? "btn-secondary" : "btn-primary"
          }`}
        >
          {isPublic ? "Make private" : "Make public"}
        </button>
      </div>

      {/* Course settings */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update.mutate({
            deckId,
            courseTag: course.trim() || null,
          });
        }}
        className="flex flex-col gap-3 border-t border-border pt-5"
      >
        <label
          htmlFor={`course-${deckId}`}
          className="text-sm font-medium"
        >
          Course tag
        </label>

        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            >
              <path d="M20 13 13 20a2 2 0 0 1-3 0l-7-7V3h10l7 7a2 2 0 0 1 0 3Z" />
              <circle cx="7.5" cy="7.5" r="1" />
            </svg>

            <input
              id={`course-${deckId}`}
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              maxLength={50}
              placeholder="e.g. COMP 426"
              className="input w-full bg-background py-3 pl-11"
            />
          </div>

          <button
            type="submit"
            disabled={!courseChanged || update.isPending}
            className="btn-secondary"
          >
            Save
          </button>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          {isPublic && !courseTag
            ? "Add a course so classmates can find this deck."
            : "Course tags help organize and discover study materials."}
        </p>
      </form>

      <ErrorText>{formatError(update.error)}</ErrorText>
    </section>
  );
}
