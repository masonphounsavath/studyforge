-- StudyForge initial schema: tables + Row Level Security.

-- ─── Tables ──────────────────────────────────────────────────────────────────

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz default now()
);

create table decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id),
  title text not null,
  course_tag text,
  source_file_url text,
  is_public boolean not null default false,
  created_at timestamptz default now()
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references decks(id) on delete cascade,
  question text not null,
  answer text not null,
  source text not null check (source in ('ai_generated', 'manual')),
  created_at timestamptz default now()
);

create table review_logs (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references cards(id) on delete cascade,
  user_id uuid not null references profiles(id),
  reviewed_at timestamptz default now(),
  grade integer not null check (grade between 0 and 5),
  interval_days integer not null,
  ease_factor numeric not null,
  next_due_at timestamptz not null
);

create table deck_copies (
  id uuid primary key default gen_random_uuid(),
  original_deck_id uuid not null references decks(id),
  copied_deck_id uuid not null unique references decks(id),
  copied_by_user_id uuid not null references profiles(id),
  copied_at timestamptz default now()
);

-- ─── Profile bootstrap ───────────────────────────────────────────────────────
-- decks/review_logs/deck_copies reference profiles(id), so every auth user
-- needs a profiles row. Create it automatically on sign-up.

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── Row Level Security ──────────────────────────────────────────────────────

alter table profiles    enable row level security;
alter table decks       enable row level security;
alter table cards       enable row level security;
alter table review_logs enable row level security;
alter table deck_copies enable row level security;

-- profiles: a user can read/update only their own row.
create policy "profiles_select_own" on profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles_update_own" on profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- decks: owner has full read/write; any authenticated user can read public decks.
create policy "decks_owner_all" on decks
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "decks_select_public" on decks
  for select to authenticated
  using (is_public = true);

-- cards: read/write via parent deck ownership; cards in public decks are
-- readable by any authenticated user.
create policy "cards_owner_all" on cards
  for all to authenticated
  using (
    exists (
      select 1 from decks d
      where d.id = cards.deck_id and d.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from decks d
      where d.id = cards.deck_id and d.owner_id = (select auth.uid())
    )
  );

create policy "cards_select_public" on cards
  for select to authenticated
  using (
    exists (
      select 1 from decks d
      where d.id = cards.deck_id and d.is_public = true
    )
  );

-- review_logs: a user can only read/write their own rows.
create policy "review_logs_own_all" on review_logs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- deck_copies: insert rows where copied_by_user_id = self; read rows they created.
create policy "deck_copies_insert_own" on deck_copies
  for insert to authenticated
  with check (copied_by_user_id = (select auth.uid()));

create policy "deck_copies_select_own" on deck_copies
  for select to authenticated
  using (copied_by_user_id = (select auth.uid()));

-- ─── Indexes for RLS joins / common lookups ──────────────────────────────────

create index decks_owner_id_idx        on decks (owner_id);
create index decks_public_course_idx   on decks (course_tag) where is_public;
create index cards_deck_id_idx         on cards (deck_id);
create index review_logs_user_card_idx on review_logs (user_id, card_id, reviewed_at desc);
