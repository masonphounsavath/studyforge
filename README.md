# StudyForge

StudyForge turns lecture notes into flashcards and schedules your reviews so you study each card right before you'd forget it.

**Live app:** https://studyforge-teal-xi.vercel.app

## What it does

- **Upload notes, get flashcards.** Upload a lecture PDF and StudyForge extracts the text and uses an LLM to write recall questions with answers, not copies of the slide text.
- **Manage your decks.** Create, edit, and delete decks and cards. You can write cards by hand or correct AI-generated ones before you study them.
- **Spaced repetition.** Study any deck whenever you like. After each card you rate it **Forgot**, **Hard** or **Got it**, and the SM-2 algorithm uses that rating to schedule the card: back tomorrow if you forgot it, further out each time you remember it. Cards that are due come first in each session, and you can shuffle.
- **Track mastery.** The dashboard shows cards due for review and your overall mastery, and each deck shows how many cards are mastered, still being learned, or new.
- **Share with classmates.** Make a deck public, browse public decks by course, and copy any of them into your own library.

## How it works

1. **Sign in** with email and password (Supabase Auth), with email confirmation and password reset.
2. **Create a deck** and upload a PDF. The file is stored in Supabase Storage, its text is extracted on the server, and the LLM's question/answer pairs are saved as cards.
3. **Study.** A session includes every card in the deck, ordered so due cards come first, then new ones. Each rating is saved as a review log that holds the card's next interval, ease factor and due date.
4. **Share.** Copying a public deck clones its cards into a new deck you own and records where it came from.

Every table uses Postgres Row Level Security, so users can only read and change their own data, apart from decks that are marked public. The LLM API key and all other secrets stay on the server.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| API | tRPC with Zod input validation |
| Database & auth | Supabase (Postgres, Auth, Storage) |
| Hosting | Vercel |

## Data model

- `profiles`: one per user
- `decks`: owned by a user, optionally public and tagged with a course
- `cards`: question/answer pairs in a deck, either `ai_generated` or `manual`
- `review_logs`: one row per review, with the SM-2 schedule
- `deck_copies`: records which public deck was copied, and by whom

The schema and access policies are in [`supabase/migrations/`](supabase/migrations/).

## Running locally

Requires Node 26 (`nvm use` picks the version in `.nvmrc`), a Supabase project, and an Anthropic API key (`LLM_API_KEY`).

```bash
npm install
cp .env.local.example .env.local   # add your Supabase URL and anon/publishable key
supabase link --project-ref <your-project-ref>
supabase db push                   # applies the schema
npm run dev                        # http://localhost:3000
npm test                           # unit tests (Vitest)
```

Front-end contributors: see [`docs/FRONTEND.md`](docs/FRONTEND.md).
