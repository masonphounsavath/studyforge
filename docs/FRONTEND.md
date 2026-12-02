# Front-end guide

Everything you need to redesign StudyForge's screens without touching the database or server code. The backend (features 1–6) is complete and tested; the current UI is plain, functional Tailwind meant to be replaced.

## Setup

```bash
nvm use            # Node 26, from .nvmrc. Older Node versions fail.
npm install
npm run dev        # http://localhost:3000
```

Ask Mason for a `.env.local` (Supabase URL/key and the LLM key). Before you push, run `npm run lint`, `npm test` and `npm run build`.

> **This is Next.js 16.** Some APIs differ from older tutorials: `params` and `searchParams` are Promises (`await params`), pages are typed with `PageProps<"/route">`, and route protection lives in `src/proxy.ts` (not `middleware.ts`). When unsure, check `node_modules/next/dist/docs/`.

## How the front end gets data

There are two rules:

1. **Reads happen in Server Components.** Pages are async server components that call a function from `src/lib/data.ts` and render the result. No loading spinners or client fetching are needed.
2. **Writes happen in Client Components through tRPC.** A `"use client"` component calls a mutation, then calls `router.refresh()` so the server page re-renders with fresh data.

```tsx
"use client";
const trpc = useTRPC();                       // from "@/trpc/client"
const router = useRouter();
const update = useMutation(
  trpc.deck.update.mutationOptions({ onSuccess: () => router.refresh() }),
);
update.mutate({ deckId, title: "New title" });
// update.isPending, update.error → show with <ErrorText>{formatError(update.error)}</ErrorText>
```

All input is validated on the server, and users can only change their own data (Postgres Row Level Security). You don't need to re-check ownership in the UI.

## Pages

| Route | File | Loads (from `data.ts`) | What it does |
|---|---|---|---|
| `/` | `app/page.tsx` | — | Landing page |
| `/login`, `/signup` | `app/(auth)/…` | — | `AuthForm` + server actions in `app/(auth)/actions.ts` |
| `/forgot-password`, `/update-password` | `app/(auth)/…` | — | Password reset (`password-forms.tsx`). The reset email link lands on `/update-password`. |
| `/dashboard` | `app/(protected)/dashboard/page.tsx` | `getMyDecks()` | Summary tiles, create deck, your decks with progress |
| `/decks/[deckId]` | `app/(protected)/decks/[deckId]/page.tsx` | `getMyDeckWithCards`, `getDeckProgress`, `getCopySource` | Manage one deck: study, share, upload PDF, add/edit/delete cards |
| `/decks/[deckId]/review` | `…/review/page.tsx` | `getStudyCards(deckId)` | Study session |
| `/browse` | `app/(protected)/browse/page.tsx` | `getPublicDecks({ course, q })`, `getPublicCourses()` | Marketplace list; filters are URL params `?course=&q=` |
| `/browse/[deckId]` | `…/browse/[deckId]/page.tsx` | `getPublicDeck(deckId)` | Read-only preview + copy |

Everything under `(protected)` requires sign-in. Signed-out users are redirected to `/login`. `app/(protected)/error.tsx` and `app/not-found.tsx` are the error and 404 pages.

## Components (`src/components`)

**Pure display. Restyle freely:**
`progress-bar.tsx`, `error-text.tsx`, `site-header.tsx`, and the stat tiles inside `dashboard/page.tsx`.

**Have logic. Change the markup and styles, but keep the hooks and handlers:**

| Component | Calls | Notes |
|---|---|---|
| `create-deck-form.tsx` | `deck.create` | Goes to the new deck on success |
| `deck-title.tsx` | `deck.update` (`title`) | Deck title with inline Rename |
| `deck-sharing.tsx` | `deck.update` (`isPublic`, `courseTag`) | Public/private toggle + course field |
| `delete-deck-button.tsx` | `deck.delete` | Uses `confirm-delete-button.tsx` (two-click confirm, no browser dialog) |
| `copy-deck-button.tsx` | `deck.copy` | Opens the new copy on success |
| `add-card-form.tsx`, `card-item.tsx` | `card.create`, `card.update`, `card.delete` | Inline add/edit/delete |
| `upload-pdf.tsx` | Supabase Storage upload → `deck.uploadDocument` → `deck.generateCards` | **Most fragile.** Has upload/processing stages and polls for new cards. Restyle only. |
| `review-session.tsx` | `review.submit` | Show answer → Forgot / Hard / Got it (keys Space, 1–3), shuffle, Study again. Ratings save in the background so there's no wait between cards. Keep that behavior. |
| `auth-form.tsx`, `password-forms.tsx` | server actions `signIn`, `signUp`, `requestPasswordReset`, `updatePassword` | |

## API reference (tRPC)

| Procedure | Input | Returns |
|---|---|---|
| `deck.create` | `{ title, courseTag? }` | the deck |
| `deck.update` | `{ deckId, title?, courseTag? (string \| null), isPublic? }` | the deck |
| `deck.delete` | `{ deckId }` | `{ id }` |
| `deck.copy` | `{ deckId }` (a public deck) | `{ id }` of your new copy |
| `deck.uploadDocument` / `deck.generateCards` | see `upload-pdf.tsx` | |
| `card.create` | `{ deckId, question, answer }` | the card |
| `card.update` | `{ cardId, question?, answer? }` | the card |
| `card.delete` | `{ cardId }` | `{ id }` |
| `review.submit` | `{ cardId, rating: "forgot" \| "hard" \| "good" }` | next interval and due date |

Limits: titles ≤ 200 chars, card text ≤ 2000, course ≤ 50, PDF ≤ 50 MB / 300 pages (`src/lib/limits.ts`).

## Domain terms used in the UI

- **New / Learning / Mastered:** never rated / next review under 21 days away / 21+ days away (`src/lib/progress.ts`).
- **Due for review:** the card's scheduled review time has passed. Studying is on demand, so "due" only orders the study queue (due cards first). It never blocks studying.
- **Course tags** are normalized on save (`"comp426"` → `"COMP 426"`) so the Browse filter groups them.

## Styling

- Tailwind CSS v4. Shared classes in `src/app/globals.css`: `.btn-primary`, `.btn-secondary`, `.input`. Change them there to restyle every button and field at once.
- Dark mode follows the OS (`prefers-color-scheme`); keep a `dark:` variant on new colors.
- The progress colors (emerald = mastered, amber = learning, gray = new) were checked for color-blind safety and contrast in both themes. If you change them, keep the counts as visible text, so the bar never relies on color alone.
- Fonts: Geist via `next/font` in `app/layout.tsx`.

## Please don't change without checking with Mason

- `src/server/**` (API), `src/lib/data.ts` queries, `src/lib/supabase/**`, `src/proxy.ts`, `supabase/migrations/**`
- `src/lib/database.types.ts` is generated. Never edit it by hand.

Need data a page doesn't load yet? Ask for a new `data.ts` function rather than querying Supabase from a component.
