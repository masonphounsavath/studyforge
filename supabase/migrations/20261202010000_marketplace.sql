-- Public deck marketplace (feature 6).

-- ─── Author names on public decks ───────────────────────────────────────────
-- profiles were readable only by their owner. Let signed-in users also read
-- the profile of anyone who has a public deck, so the marketplace can show
-- who made it. profiles holds only id, full_name and created_at.

create policy "profiles_select_public_deck_owners" on profiles
  for select to authenticated
  using (
    exists (
      select 1 from public.decks d
      where d.owner_id = profiles.id and d.is_public = true
    )
  );

-- ─── Copy a public deck into your library ───────────────────────────────────
-- Creates a private deck owned by the caller with the same title, course and
-- cards, and records the copy in deck_copies, all in one transaction.
-- security invoker (the default): every read and insert below goes through
-- the caller's RLS policies, so only public decks can be read and the new rows
-- can only be owned by the caller.

create function public.copy_public_deck(p_deck_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_src record;
  v_new uuid;
begin
  if v_uid is null then
    raise exception 'Not signed in.' using errcode = '28000';
  end if;

  select id, title, course_tag, owner_id into v_src
  from public.decks
  where id = p_deck_id and is_public = true;

  if not found then
    raise exception 'Deck not found.' using errcode = 'P0002';
  end if;

  if v_src.owner_id = v_uid then
    raise exception 'This is already your deck.' using errcode = 'P0001';
  end if;

  insert into public.decks (owner_id, title, course_tag, is_public)
  values (v_uid, v_src.title, v_src.course_tag, false)
  returning id into v_new;

  -- Keep created_at so the copy lists cards in the same order as the original.
  insert into public.cards (deck_id, question, answer, source, created_at)
  select v_new, question, answer, source, created_at
  from public.cards
  where deck_id = p_deck_id;

  insert into public.deck_copies (original_deck_id, copied_deck_id, copied_by_user_id)
  values (p_deck_id, v_new, v_uid);

  return v_new;
end;
$$;

revoke execute on function public.copy_public_deck(uuid) from public, anon;
grant execute on function public.copy_public_deck(uuid) to authenticated;
