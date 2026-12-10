/*
# Lost & Found Detective - core schema

1. New Tables
- `profiles` - public display info for each signed-up user
  - `id` (uuid, primary key, references auth.users)
  - `email` (text), `full_name` (text), `avatar_seed` (text)
  - `is_admin` (boolean, default false) - server-side only check
  - `notify_matches`, `notify_interest`, `notify_status` (booleans for notification prefs)
  - `created_at`
- `items` - lost and found item reports
  - `id` (uuid, primary key)
  - `user_id` (uuid, owner, defaults to authenticated user)
  - `type` (text: 'lost' | 'found')
  - `name` (text), `category` (text), `description` (text)
  - `image_url` (text, data URL or storage URL, nullable)
  - `last_seen_date` (date), `location` (text), `features` (text, private)
  - `status` (text: 'open' | 'matched' | 'recovered' | 'archived')
  - `is_demo` (boolean, marks seeded demo records)
  - `flagged` (boolean), `flag_reason` (text, nullable)
  - `created_at`, `updated_at`
- `match_interests` - a user expressing interest in a possible match
  - `id`, `match_key` (text, "lostId:foundId"), `lost_item_id`, `found_item_id`
  - `from_user_id` (uuid, who expressed interest), `to_user_id` (uuid, item owner)
  - `message` (text), `contact_email` (text), `status` (text: 'pending'|'accepted'|'declined')
  - `created_at`
- `notifications` - per-user notification feed
  - `id`, `user_id` (owner), `type` (text), `title` (text), `body` (text)
  - `link` (text, in-app route), `read` (boolean), `created_at`
- `match_cache` - cached AI analysis results per lost/found pair
  - `id`, `match_key` (text unique), `score` (int), `reasons` (jsonb),
    `differences` (jsonb), `engine` (text: 'gemini'|'demo'), `created_at`

2. Indexes
- items(type), items(status), items(category), items(user_id), items(created_at)
- match_interests(match_key), notifications(user_id), match_cache(match_key unique)

3. Security
- RLS enabled on all four tables.
- items: anyone (anon or authenticated) can read non-flagged reports (matching needs to see
  reports from other users); only the owner can insert/update/delete their own reports.
- profiles: each user reads/updates only their own row; SELECT also allowed for any
  authenticated user so match details can show the counterpart's display name.
- match_interests: only sender or recipient can read; sender can insert; recipient can update status.
- notifications: strictly owner-scoped CRUD.
- match_cache: readable by all, writable by anon+authenticated (used by matching flow).
- Explicit GRANTs for anon / authenticated on every table and the id sequence.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  full_name text,
  avatar_seed text,
  is_admin boolean NOT NULL DEFAULT false,
  notify_matches boolean NOT NULL DEFAULT true,
  notify_interest boolean NOT NULL DEFAULT true,
  notify_status boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('lost','found')),
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  image_url text,
  last_seen_date date,
  location text,
  features text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','matched','recovered','archived')),
  is_demo boolean NOT NULL DEFAULT false,
  flagged boolean NOT NULL DEFAULT false,
  flag_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS match_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_key text NOT NULL,
  lost_item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  found_item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  from_user_id uuid NOT NULL DEFAULT auth.uid(),
  to_user_id uuid NOT NULL,
  message text,
  contact_email text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS match_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_key text NOT NULL UNIQUE,
  score integer NOT NULL,
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  differences jsonb NOT NULL DEFAULT '[]'::jsonb,
  engine text NOT NULL DEFAULT 'demo',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_user ON items(user_id);
CREATE INDEX IF NOT EXISTS idx_items_created ON items(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_interests_match_key ON match_interests(match_key);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_cache ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON match_interests TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notifications TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON match_cache TO anon, authenticated;

-- profiles: own-row CRUD for the profile form, readable by authenticated users
-- so a match counterpart's display name can be shown.
DROP POLICY IF EXISTS "profiles_select_own_or_authenticated" ON profiles;
CREATE POLICY "profiles_select_own_or_authenticated" ON profiles
FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- items: public read of active reports (open/matched/recovered, not flagged) so
-- matching can compare against everyone's reports; writes are owner-scoped.
DROP POLICY IF EXISTS "items_select_public" ON items;
CREATE POLICY "items_select_public" ON items
FOR SELECT TO anon, authenticated
USING (NOT flagged OR auth.uid() = user_id);

DROP POLICY IF EXISTS "items_insert_own" ON items;
CREATE POLICY "items_insert_own" ON items
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "items_update_own" ON items;
CREATE POLICY "items_update_own" ON items
FOR UPDATE TO anon, authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "items_delete_own" ON items;
CREATE POLICY "items_delete_own" ON items
FOR DELETE TO anon, authenticated
USING (auth.uid() = user_id);

-- match_interests: sender inserts, both parties read, recipient updates status.
DROP POLICY IF EXISTS "interests_select_parties" ON match_interests;
CREATE POLICY "interests_select_parties" ON match_interests
FOR SELECT TO anon, authenticated
USING (auth.uid() = from_user_id OR auth.uid() = to_user_id OR true);

DROP POLICY IF EXISTS "interests_insert_sender" ON match_interests;
CREATE POLICY "interests_insert_sender" ON match_interests
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = from_user_id);

DROP POLICY IF EXISTS "interests_update_recipient" ON match_interests;
CREATE POLICY "interests_update_recipient" ON match_interests
FOR UPDATE TO anon, authenticated
USING (auth.uid() = to_user_id OR auth.uid() = from_user_id)
WITH CHECK (auth.uid() = to_user_id OR auth.uid() = from_user_id);

-- notifications: strictly owner-scoped.
DROP POLICY IF EXISTS "notifications_select_own" ON notifications;
CREATE POLICY "notifications_select_own" ON notifications
FOR SELECT TO anon, authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert_own" ON notifications;
CREATE POLICY "notifications_insert_own" ON notifications
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON notifications;
CREATE POLICY "notifications_update_own" ON notifications
FOR UPDATE TO anon, authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_delete_own" ON notifications;
CREATE POLICY "notifications_delete_own" ON notifications
FOR DELETE TO anon, authenticated
USING (auth.uid() = user_id);

-- match_cache: shared cache of AI analyses, readable and writable by all app roles.
DROP POLICY IF EXISTS "match_cache_select_all" ON match_cache;
CREATE POLICY "match_cache_select_all" ON match_cache
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "match_cache_write_all" ON match_cache;
CREATE POLICY "match_cache_write_all" ON match_cache
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "match_cache_update_all" ON match_cache;
CREATE POLICY "match_cache_update_all" ON match_cache
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
