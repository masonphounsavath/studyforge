-- Seeds a test deck with manually written cards for one existing user.
-- Replace YOUR_EMAIL_HERE with the account's email, then run:
--   supabase db query --linked -f supabase/seed-test-deck.sql

with owner as (
  select id from auth.users where email = 'YOUR_EMAIL_HERE'
),
new_deck as (
  insert into public.decks (owner_id, title, course_tag)
  select id, 'Test Deck: Web Fundamentals', 'COMP 426' from owner
  returning id
)
insert into public.cards (deck_id, question, answer, source)
select new_deck.id, q, a, 'manual'
from new_deck,
  (values
    ('What HTTP status code means the client must authenticate?', '401 Unauthorized'),
    ('What does Row Level Security (RLS) do in Postgres?', 'Filters which rows each user can read or write, using per-table policies evaluated on every query.'),
    ('In SM-2, what happens to the review interval when you grade a card below 3?', 'It resets: the card is shown again soon (interval back to 1 day).'),
    ('What is the difference between a Server Component and a Client Component in Next.js?', 'Server Components render on the server and can access secrets/data directly; Client Components run in the browser and can use state and event handlers.'),
    ('Why should an API never trust a user id sent by the client?', 'The client can send any value; identity must come from a verified session (e.g. the Supabase auth cookie).')
  ) as seed(q, a);
