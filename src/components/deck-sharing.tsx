"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorText } from "@/components/error-text";
import { formatError } from "@/lib/format-error";
import { useTRPC } from "@/trpc/client";

/** Owner controls for a deck's course tag and marketplace visibility. */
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
      className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-medium">{isPublic ? "Public deck" : "Private deck"}</h2>
          <p className="text-sm text-zinc-500">
            {isPublic ? (
              <>
                Anyone signed in can find this deck in{" "}
                <Link href="/browse" className="underline">
                  Browse
                </Link>{" "}
                and copy it. Your study progress stays private.
              </>
            ) : (
              "Only you can see this deck."
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => update.mutate({ deckId, isPublic: !isPublic })}
          disabled={update.isPending}
          className={isPublic ? "btn-secondary" : "btn-primary"}
        >
          {isPublic ? "Make private" : "Make public"}
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          update.mutate({ deckId, courseTag: course.trim() || null });
        }}
        className="flex flex-col gap-1"
      >
        <label htmlFor={`course-${deckId}`} className="text-sm font-medium">
          Course
        </label>
        <div className="flex gap-2">
          <input
            id={`course-${deckId}`}
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            maxLength={50}
            placeholder="e.g. COMP 426"
            className="input min-w-0 flex-1"
          />
          <button
            type="submit"
            disabled={!courseChanged || update.isPending}
            className="btn-secondary disabled:opacity-50"
          >
            Save
          </button>
        </div>
        {isPublic && !courseTag && (
          <p className="text-xs text-zinc-500">Add a course so classmates can find this deck.</p>
        )}
      </form>

      <ErrorText>{formatError(update.error)}</ErrorText>
    </section>
  );
}
