-- Allow decks to be deleted even after they've been copied.
-- Deleting either the original or the copied deck removes the deck_copies
-- record that links them. Cards and review_logs already cascade.

alter table deck_copies
  drop constraint deck_copies_original_deck_id_fkey,
  add constraint deck_copies_original_deck_id_fkey
    foreign key (original_deck_id) references decks(id) on delete cascade;

alter table deck_copies
  drop constraint deck_copies_copied_deck_id_fkey,
  add constraint deck_copies_copied_deck_id_fkey
    foreign key (copied_deck_id) references decks(id) on delete cascade;
