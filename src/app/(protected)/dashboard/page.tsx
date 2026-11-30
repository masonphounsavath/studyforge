import { HealthCheck } from "@/components/health-check";
import { requireUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Signed in as {user.email}
        </p>
      </div>
      <p className="text-zinc-600 dark:text-zinc-400">
        Your decks will appear here.
      </p>
      <HealthCheck />
    </main>
  );
}
