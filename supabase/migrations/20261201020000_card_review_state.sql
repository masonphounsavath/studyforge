-- Latest SM-2 state per (user, card): the newest review_logs row for each.
-- security_invoker makes the view run with the caller's permissions, so the
-- review_logs RLS policy still limits each user to their own rows.

create view public.card_review_state
with (security_invoker = true) as
select distinct on (user_id, card_id)
  user_id,
  card_id,
  reviewed_at,
  grade,
  interval_days,
  ease_factor,
  next_due_at
from public.review_logs
order by user_id, card_id, reviewed_at desc;

grant select on public.card_review_state to authenticated;
