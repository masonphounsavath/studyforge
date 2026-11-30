import Link from "next/link";
import { HealthCheck } from "@/components/health-check";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-16">
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Turn lecture notes into flashcards you&apos;ll actually remember.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Upload your slides, get AI-generated recall questions, and review them
          on a spaced-repetition schedule.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn-primary">
            Go to dashboard
          </Link>
          <Link href="/signup" className="btn-secondary">
            Create an account
          </Link>
        </div>
      </section>

      <HealthCheck />
    </main>
  );
}
