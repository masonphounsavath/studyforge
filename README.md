# StudyForge

StudyForge turns lecture notes into flashcards and schedules your reviews so you study each card right before you'd forget it.

**Live app:** https://studyforge-teal-xi.vercel.app

## What it does

- **Upload notes, get flashcards.** Upload a lecture PDF and StudyForge extracts the text and uses an LLM to write recall questions with answers, not copies of the slide text.
- **Manage your decks.** Create, edit, and delete decks and cards. You can write cards by hand or correct AI-generated ones before you study them.
- **Spaced repetition.** After each card you rate how well you remembered it (0–5). The SM-2 algorithm uses that rating to decide when you'll see the card next: soon if you struggled, later if it was easy.
- **Track mastery.** Each deck shows how many cards are mastered, still being learned, or new.
- **Share with classmates.** Make a deck public, browse public decks by course, and copy any of them into your own library.

## How it works

1. **Sign in** with email and password (Supabase Auth).
2. **Create a deck** and upload a PDF. The file is stored in Supabase Storage, its text is extracted on the server, and the LLM's question/answer pairs are saved as cards.
3. **Review.** Your queue shows cards that are due today plus cards you haven't seen yet. Each grade is saved as a review log that holds the card's next interval, ease factor and due date.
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

Requires Node 22+ (`nvm use` picks the version in `.nvmrc`), a Supabase project, and an Anthropic API key (`LLM_API_KEY`).

```bash
npm install
cp .env.local.example .env.local   # add your Supabase URL and anon/publishable key
supabase link --project-ref <your-project-ref>
supabase db push                   # applies the schema
npm run dev                        # http://localhost:3000
```
