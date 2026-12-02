-- Per-deck study progress for the signed-in user, aggregated in the database
-- so the dashboard doesn't have to fetch every review row.
--
--   new      = never reviewed
--   learning = reviewed, current interval under 21 days
--   mastered = current interval of 21 days or more (keep in sync with
--              MASTERED_INTERVAL_DAYS in src/lib/progress.ts)
--   due      = reviewed and next_due_at has passed
--
-- security_invoker keeps the decks/cards/review_logs RLS policies in force.

create view public.deck_progress
with (security_invoker = true) as
select
  d.id as deck_id,
  d.owner_id,
  count(c.id)::int as total_cards,
  count(c.id) filter (where s.card_id is null)::int as new_cards,
  count(s.card_id) filter (where s.interval_days < 21)::int as learning_cards,
  count(s.card_id) filter (where s.interval_days >= 21)::int as mastered_cards,
  count(s.card_id) filter (where s.next_due_at <= now())::int as due_cards
from public.decks d
left join public.cards c on c.deck_id = d.id
left join public.card_review_state s
  on s.card_id = c.id and s.user_id = (select auth.uid())
group by d.id, d.owner_id;

grant select on public.deck_progress to authenticated;
