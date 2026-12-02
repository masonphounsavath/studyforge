import "server-only";

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { type DeckProgress, toDeckProgress } from "@/lib/progress";
import { createClient } from "@/lib/supabase/server";

/**
 * Server-side reads for pages. These run inside Server Components with the
 * caller's session, so RLS still applies; mutations go through tRPC.
 */

export async function getMyDecks() {
  const user = await requireUser();
  const supabase = await createClient();
  // Filter by owner explicitly: RLS would also return other users' public decks.
  const { data, error } = await supabase
    .from("decks")
    .select("id, title, course_tag, is_public, created_at, cards(count)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const progressByDeck = await getProgressByDeck(user.id);
  return data.map(({ cards, ...deck }) => ({
    ...deck,
    cardCount: cards[0]?.count ?? 0,
    progress: toDeckProgress(progressByDeck.get(deck.id)),
  }));
}

/** Study progress for every deck you own, keyed by deck id. */
async function getProgressByDeck(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deck_progress")
    .select("*")
    .eq("owner_id", userId);

  if (error) throw new Error(error.message);
  return new Map(data.map((row) => [row.deck_id, row]));
}

/** Study progress for one deck you own. */
export async function getDeckProgress(deckId: string): Promise<DeckProgress> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deck_progress")
    .select("*")
    .eq("deck_id", deckId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    // Runs alongside getMyDeckWithCards, so treat a malformed id the same way (404, not 500).
    if (error.code === "22P02") notFound();
    throw new Error(error.message);
  }
  return toDeckProgress(data ?? undefined);
}

export async function getMyDeckWithCards(deckId: string) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: deck, error } = await supabase
    .from("decks")
    .select("*, cards(*)")
    .eq("id", deckId)
    .eq("owner_id", user.id)
    .order("created_at", { referencedTable: "cards", ascending: true })
    .maybeSingle();

  if (error) {
    // An invalid uuid is a 22P02 error; treat it like a missing deck.
    if (error.code === "22P02") notFound();
    throw new Error(error.message);
  }
  if (!deck) notFound();
  return deck;
}

export type QueueCard = { id: string; question: string; answer: string };

/**
 * Every card in a deck you own, ordered for studying: overdue cards first
 * (oldest due first), then never-reviewed cards, then the rest (soonest due
 * first). Studying is on demand, so nothing is ever left out of the queue.
 */
export async function getStudyCards(deckId: string) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: deck, error } = await supabase
    .from("decks")
    .select("id, title, cards(id, question, answer, created_at)")
    .eq("id", deckId)
    .eq("owner_id", user.id)
    .order("created_at", { referencedTable: "cards", ascending: true })
    .maybeSingle();

  if (error) {
    if (error.code === "22P02") notFound();
    throw new Error(error.message);
  }
  if (!deck) notFound();

  // Join through cards so the filter is one deck id, not a long list of card ids.
  const { data: states, error: stateError } = await supabase
    .from("card_review_state")
    .select("card_id, next_due_at, cards!inner(deck_id)")
    .eq("user_id", user.id)
    .eq("cards.deck_id", deckId);

  if (stateError) throw new Error(stateError.message);

  const dueAtByCard = new Map(
    states.map((s) => [s.card_id, s.next_due_at ? new Date(s.next_due_at).getTime() : null]),
  );
  const now = Date.now();
  // Lower bucket first: 0 = overdue, 1 = new, 2 = not due yet.
  const bucket = (dueAt: number | null | undefined) =>
    dueAt == null ? 1 : dueAt <= now ? 0 : 2;

  const cards = deck.cards
    .map((card, position) => ({ card, position, dueAt: dueAtByCard.get(card.id) }))
    .sort(
      (a, b) =>
        bucket(a.dueAt) - bucket(b.dueAt) ||
        (a.dueAt ?? 0) - (b.dueAt ?? 0) ||
        a.position - b.position,
    )
    .map(({ card }) => ({ id: card.id, question: card.question, answer: card.answer }));

  return { deck: { id: deck.id, title: deck.title }, cards };
}
