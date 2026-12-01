import Link from "next/link";

export default function DeckNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Deck not found</h1>
      <p className="text-zinc-500">It may have been deleted, or it belongs to someone else.</p>
      <Link href="/dashboard" className="btn-secondary">
        Back to my decks
      </Link>
    </main>
  );
}
