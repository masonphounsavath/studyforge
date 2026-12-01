import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];

export type Deck = Tables["decks"]["Row"];
export type Card = Tables["cards"]["Row"];
export type ReviewLog = Tables["review_logs"]["Row"];
