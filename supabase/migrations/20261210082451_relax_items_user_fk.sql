/*
# Allow demo persona ownership on items

1. What this does
- Drops the hard foreign key from items.user_id to auth.users so seeded demo rows can be
  owned by a fixed demo persona uuid that is not a real account.
- Keeps the NOT NULL + DEFAULT auth.uid() behavior, so real inserts are still owned by the
  signed-in user and RLS still scopes every write to the owner.

2. Security
- No policy changes; RLS owner checks (auth.uid() = user_id) still fully apply.
*/

ALTER TABLE items DROP CONSTRAINT IF EXISTS items_user_id_fkey;
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;
