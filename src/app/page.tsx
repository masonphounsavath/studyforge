
import Link from "next/link";

const features = [
  {
    title: "Upload your notes",
    description:
      "Import lecture slides and PDF documents. Spend less time creating study materials and more time learning.",
    icon: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6" />
        <path d="M12 18v-6m-3 3 3-3 3 3" />
      </>
    ),
  },
  {
    title: "Generate with AI",
    description:
      "Automatically transform your lecture content into focused, meaningful recall questions.",
    icon: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
        <path d="M5 3v4M3 5h4M19 17v4m-2-2h4" />
      </>
    ),
  },
  {
    title: "Build lasting knowledge",
    description:
      "Review flashcards with spaced repetition and track your progress as you master your material.",
    icon: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 5-5 4 4 5-7" />
        <path d="M16 6h5v5" />
      </>
    ),
  },
];

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col overflow-hidden">

      {/* Background lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-175 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_65%)]"
      />

      {/* HERO SECTION */}
      <section className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-6 py-20 sm:py-28 lg:grid-cols-2 lg:px-8 lg:py-32">

        {/* Hero content */}
        <div className="flex flex-col items-start gap-6">

          {/* AI badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-4 py-2 text-xs font-semibold text-primary">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
            </svg>
            AI-powered learning
          </div>

          {/* Main heading */}
          <h1 className="text-5xl leading-[1.1] font-bold tracking-tight sm:text-6xl xl:text-7xl">
            Study smarter.
            <span className="mt-2 block bg-linear-to-r from-indigo-300 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Remember more.
            </span>
          </h1>

          {/* Description */}
          <p className="max-w-xl text-lg leading-relaxed text-muted">
            Transform your lecture notes into intelligent
            flashcards. Study at your own pace, strengthen your
            memory, and master your material with spaced repetition.
          </p>

          {/* Call-to-action buttons */}
          <div className="mt-2 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="btn-primary px-6 py-3.5 text-base"
            >
              Start studying
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>

            <Link
              href="/signup"
              className="btn-secondary px-6 py-3.5 text-base"
            >
              Create an account
            </Link>
          </div>

          <p className="text-sm text-muted">
            Built for students. Designed for better learning.
          </p>
        </div>

        {/* INTERACTIVE FLASHCARD PREVIEW */}
        <div className="relative mx-auto w-full max-w-lg">

          {/* Glow behind the card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full bg-indigo-500/10 blur-3xl"
          />

          <div className="relative rounded-3xl border border-border bg-surface p-5 shadow-2xl shadow-black/30 sm:p-7">

            {/* Preview header */}
            <div className="mb-5 flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-foreground">
                Study session
              </span>

              <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
                Preview
              </span>
            </div>

            {/* Course and progress */}
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-primary">
                COMP 426
              </span>

              <span className="text-xs text-muted">
                8 of 20 cards
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 overflow-hidden rounded-full bg-background">
              <div className="h-full w-2/5 rounded-full bg-linear-to-r from-indigo-400 to-violet-400" />
            </div>

            {/* Example flashcard */}
            <div className="mt-6 flex min-h-64 flex-col items-center justify-center gap-5 rounded-2xl border border-border bg-background p-6 text-center">

              <span className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">
                Question
              </span>

              <h2 className="text-2xl leading-snug font-semibold">
                What is a React Server Component?
              </h2>

              {/* Native interactive answer reveal */}
              <details className="group w-full">
                <summary className="cursor-pointer list-none rounded-xl bg-primary-soft px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">
                    Show answer
                  </span>
                  <span className="hidden group-open:inline">
                    Hide answer
                  </span>
                </summary>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  A React component that renders on the server,
                  can access server-side data, and does not require
                  its own JavaScript to run in the browser.
                </p>
              </details>
            </div>

            {/* Example rating controls */}
            <div
              aria-hidden="true"
              className="mt-5 grid grid-cols-3 gap-3 text-center"
            >
              <div className="rounded-xl border border-red-400/20 bg-red-400/10 py-3 text-sm font-medium text-red-400">
                Forgot
              </div>

              <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 py-3 text-sm font-medium text-amber-400">
                Hard
              </div>

              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 py-3 text-sm font-medium text-emerald-400">
                Got it
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-muted">
            An interactive preview of the StudyForge experience
          </p>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="relative border-t border-border bg-surface/30">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">

          {/* Section heading */}
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
              How it works
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              A better way to learn.
            </h2>

            <p className="mt-4 leading-relaxed text-muted">
              Everything you need to turn your course material
              into lasting knowledge.
            </p>
          </div>

          {/* Feature cards */}
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-border bg-surface p-7 transition-colors duration-200 hover:border-primary/40"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {feature.icon}
                    </svg>
                  </div>

                  <span className="font-mono text-xs text-muted">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-semibold">
                  {feature.title}
                </h3>

                <p className="text-sm leading-relaxed text-muted">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="relative mx-auto w-full max-w-7xl px-6 py-20 lg:px-8">
        <div className="rounded-3xl border border-primary/20 bg-linear-to-br from-indigo-500/10 to-violet-500/5 px-6 py-14 text-center">

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your next study session starts here.
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-muted">
            Turn overwhelming lecture notes into manageable
            study sessions, one flashcard at a time.
          </p>

          <Link
            href="/dashboard"
            className="btn-primary mt-7 px-7 py-3"
          >
            Get started
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 lg:px-8">
          <Link href="/" className="font-bold tracking-tight">
            Study<span className="text-primary">Forge</span>
          </Link>

          <p className="text-xs text-muted">
            Built for the way you learn.
          </p>
        </div>
      </footer>
    </main>
  );
}
