import "server-only";

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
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
  return data.map(({ cards, ...deck }) => ({
    ...deck,
    cardCount: cards[0]?.count ?? 0,
  }));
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
