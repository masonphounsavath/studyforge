import "server-only";

import type { PostgrestError } from "@supabase/supabase-js";
import { TRPCError } from "@trpc/server";

/**
 * Maps a Supabase/PostgREST error to a TRPCError. Row Level Security hides
 * rows the caller doesn't own, so "no rows" and RLS violations both surface
 * as NOT_FOUND rather than leaking whether the row exists.
 */
export function toTRPCError(error: PostgrestError, what = "Resource"): TRPCError {
  // PGRST116: .single() matched zero rows. 42501: RLS insufficient_privilege.
  // 23503: foreign key violation (e.g. deck id doesn't exist).
  if (error.code === "PGRST116" || error.code === "42501" || error.code === "23503") {
    return new TRPCError({ code: "NOT_FOUND", message: `${what} not found.` });
  }
  return new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message, cause: error });
}
