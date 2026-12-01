-- Create a profiles row for any auth user missing one. decks, review_logs and
-- deck_copies all reference profiles(id), so without it every insert fails.
-- The on_auth_user_created trigger covers new sign-ups; this repairs accounts
-- whose profile row was removed. Safe to re-run.

insert into public.profiles (id, full_name)
select u.id, u.raw_user_meta_data ->> 'full_name'
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);
