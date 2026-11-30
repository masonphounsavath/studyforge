# StudyForge

Upload lecture notes, get AI-generated flashcards, review them with SM-2 spaced repetition.
COMP 426 final project.

**Stack:** Next.js 16 (App Router, TypeScript, Tailwind) · tRPC v11 · Supabase (Postgres, Auth, Storage) · Zod · Vercel

## Progress

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation | Next.js + Tailwind scaffold, Supabase schema + RLS, email/password auth, protected routes, tRPC health check | ✅ Done (Vercel deploy pending) |
| 2. Deck & card CRUD | `deck.create`, `card.update`, my-decks list, deck detail, manual card editing | ⏳ Not started |
| 3. Upload & AI generation | PDF upload to Storage, text extraction, LLM card generation | ⏳ Not started |
| 4. Spaced repetition | SM-2 `card.review`, `deck.myQueue`, review session, `progress.summary` | ⏳ Not started |
| 5. Marketplace | Public toggle, `deck.listPublic`, `deck.copy` | ⏳ Not started |
| 6. Polish | Loading/empty/error states, mobile check, final production deploy | ⏳ Not started |

### Phase 1 details
- **Database:** `profiles`, `decks`, `cards`, `review_logs`, `deck_copies` with Row Level Security on every table, plus a trigger that creates a `profiles` row on sign-up. Applied to the hosted Supabase project via `supabase db push`.
- **Auth:** Supabase email/password sign-up (with email confirmation), sign-in, sign-out; session kept in cookies and refreshed by `src/proxy.ts`.
- **Protected routes:** everything under `src/app/(protected)/` requires a verified session.
- **API:** tRPC v11 with a `protectedProcedure` that takes the user only from the Supabase session. A `health` procedure proves the browser → tRPC → Supabase round-trip.
- **Verified:** typecheck, lint, production build; RLS blocks anonymous reads/writes; sign-up/sign-in/sign-out tested manually.

## Local development

Requires Node 20+, Docker, and the [Supabase CLI](https://supabase.com/docs/guides/cli).

```bash
npm install
supabase start                 # boots local Postgres/Auth and applies supabase/migrations
cp .env.local.example .env.local
# paste the API URL and anon/publishable key from `supabase status` into .env.local
npm run dev                    # http://localhost:3000
```

Reset the local DB (re-runs all migrations): `supabase db reset`.

## Project layout

| Path | What |
|---|---|
| `supabase/migrations/` | Schema + RLS policies (SQL) |
| `src/server/trpc.ts` | tRPC init, Supabase-session context, `protectedProcedure` |
| `src/server/routers/` | tRPC routers |
| `src/app/api/trpc/[trpc]/route.ts` | tRPC HTTP handler |
| `src/trpc/client.tsx` | tRPC + React Query client provider |
| `src/lib/supabase/` | Browser, server, and proxy Supabase clients |
| `src/proxy.ts` | Session refresh + optimistic auth redirect (Next 16's replacement for middleware) |
| `src/app/(protected)/` | Pages that require sign-in (guarded in `layout.tsx`) |

## Environment variables

See `.env.local.example`. Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are exposed to the browser; all other secrets are server-only.
