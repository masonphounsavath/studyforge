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

// ─── Marketplace ─────────────────────────────────────────────────────────────

/**
 * Public decks for the browse page, newest first. Optional filters: an exact
 * course tag and a case-insensitive title search.
 */
export async function getPublicDecks({ course, q }: { course?: string; q?: string }) {
  const user = await requireUser();
  const supabase = await createClient();

  let query = supabase
    .from("decks")
    .select("id, title, course_tag, owner_id, created_at, cards(count), profiles(full_name)")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(100);

  if (course) query = query.eq("course_tag", course);
  if (q) query = query.ilike("title", `%${q.replace(/[\\%_]/g, "\\$&")}%`);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return data.map(({ cards, profiles, ...deck }) => ({
    ...deck,
    cardCount: cards[0]?.count ?? 0,
    authorName: profiles?.full_name ?? null,
    isMine: deck.owner_id === user.id,
  }));
}

/** Distinct course tags that have at least one public deck, sorted. */
export async function getPublicCourses() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("decks")
    .select("course_tag")
    .eq("is_public", true)
    .not("course_tag", "is", null);

  if (error) throw new Error(error.message);
  return [...new Set(data.map((d) => d.course_tag as string))].sort();
}

/**
 * A public deck with its cards, for the preview page, plus the id of your
 * most recent copy of it (if you've copied it and still have the copy).
 */
export async function getPublicDeck(deckId: string) {
  const user = await requireUser();
  const supabase = await createClient();

  const [deckRes, copyRes] = await Promise.all([
    supabase
      .from("decks")
      .select("id, title, course_tag, owner_id, created_at, cards(id, question, answer), profiles(full_name)")
      .eq("id", deckId)
      .eq("is_public", true)
      .order("created_at", { referencedTable: "cards", ascending: true })
      .maybeSingle(),
    supabase
      .from("deck_copies")
      .select("copied_deck_id")
      .eq("original_deck_id", deckId)
      .eq("copied_by_user_id", user.id)
      .order("copied_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (deckRes.error) {
    if (deckRes.error.code === "22P02") notFound();
    throw new Error(deckRes.error.message);
  }
  if (!deckRes.data) notFound();
  if (copyRes.error && copyRes.error.code !== "22P02") throw new Error(copyRes.error.message);

  const { profiles, ...deck } = deckRes.data;
  return {
    ...deck,
    authorName: profiles?.full_name ?? null,
    isMine: deck.owner_id === user.id,
    myCopyId: copyRes.data?.copied_deck_id ?? null,
  };
}

/**
 * Where a deck you own was copied from, if it's a copy. The original is only
 * returned while it's still public.
 */
export async function getCopySource(deckId: string) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deck_copies")
    .select("original_deck_id, decks!deck_copies_original_deck_id_fkey(id, title, is_public)")
    .eq("copied_deck_id", deckId)
    .eq("copied_by_user_id", user.id)
    .maybeSingle();

  if (error) {
    if (error.code === "22P02") notFound();
    throw new Error(error.message);
  }
  const original = data?.decks;
  return original?.is_public ? { id: original.id, title: original.title } : null;
}
