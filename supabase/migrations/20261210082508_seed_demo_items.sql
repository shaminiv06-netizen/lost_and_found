/*
# Seed demo data for Lost & Found Detective

1. What this does
- Inserts 10 demo item reports (4 lost, 6 found) with realistic photos from a stock photo
  service. Pairs are intentionally similar so AI/demo matching has real pairs to surface.
- All rows are marked `is_demo = true` and are shown in the UI as demo records.

2. Notes
- Row ids are explicit and fixed so this migration is idempotent (re-running does nothing)
  and a database rebuild reproduces the exact same demo dataset.
- The owner id is a fixed demo persona uuid, not a real account (the FK was relaxed for it).
*/

INSERT INTO items (id, user_id, type, name, category, description, image_url, last_seen_date, location, features, status, is_demo)
VALUES
  ('11111111-1111-1111-1111-111111111001', '00000000-0000-0000-0000-00000000d001', 'lost',
   'Brown leather bifold wallet', 'Wallet', 'A brown leather bifold wallet with visible stitching, probably left at a cafe table. It had a few cards and a university ID inside.',
   'https://images.pexels.com/photos/915917/pexels-photo-915917.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-04', 'Riverside Cafe, Elm Street', 'Stamped initials "J.M." on the bottom corner, a small scratch near the card slot',
   'open', true),

  ('11111111-1111-1111-1111-111111111002', '00000000-0000-0000-0000-00000000d001', 'lost',
   'Set of house keys on a blue carabiner', 'Keys', 'Bunch of four keys on a blue climbing-carabiner keyring. Lost somewhere between the park and the library.',
   'https://images.pexels.com/photos/14721/pexels-photo.jpg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-03', 'Central Park north entrance', 'Blue carabiner, one key has a yellow rubber cover',
   'open', true),

  ('11111111-1111-1111-1111-111111111003', '00000000-0000-0000-0000-00000000d001', 'lost',
   'Cracked-screen Android phone', 'Phone', 'Dark grey smartphone with a spider-web crack in the top-left corner of the screen. Had a slim black case.',
   'https://images.pexels.com/photos/16658257/pexels-photo-16658257.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-06', 'City bus route 12, downtown', 'Crack spreads from the front camera corner, small dent on the bottom edge',
   'open', true),

  ('11111111-1111-1111-1111-111111111004', '00000000-0000-0000-0000-00000000d001', 'lost',
   'Black hiking backpack', 'Backpack', 'A black daypack with a thermos in the side pocket. Left on a bench while taking photos.',
   'https://images.pexels.com/photos/18999228/pexels-photo-18999228.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-05', 'Canal district, near the bridge', 'Small red patch stitched inside the main zip, brand tag worn off',
   'open', true),

  ('11111111-1111-1111-1111-111111111101', '00000000-0000-0000-0000-00000000d001', 'found',
   'Leather wallet found under table', 'Wallet', 'Found a brown leather bifold wallet under a table while cleaning. It looks well used and has some initials stamped on it.',
   'https://images.pexels.com/photos/4452393/pexels-photo-4452393.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-05', 'Riverside Cafe, Elm Street', 'Looks like initials on the corner, feels like real leather',
   'open', true),

  ('11111111-1111-1111-1111-111111111102', '00000000-0000-0000-0000-00000000d001', 'found',
   'Keys on a carabiner in the grass', 'Keys', 'Spotted a set of keys with a blue carabiner lying in the grass near the park gate. Handed in so the owner can claim it.',
   'https://images.pexels.com/photos/114741/pexels-photo-114741.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-04', 'Central Park north entrance', 'At least four keys, one with a rubber cover',
   'open', true),

  ('11111111-1111-1111-1111-111111111103', '00000000-0000-0000-0000-00000000d001', 'found',
   'Phone with cracked screen', 'Phone', 'Found a phone on the seat of a bus. The screen is badly cracked in one corner but it powers on.',
   'https://images.pexels.com/photos/16658255/pexels-photo-16658255.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-07', 'City bus route 12, downtown', 'Crack in the top-left corner, black slim case',
   'open', true),

  ('11111111-1111-1111-1111-111111111104', '00000000-0000-0000-0000-00000000d001', 'found',
   'Backpack left on a bench', 'Backpack', 'A black backpack was left on the bench by the bridge for hours so I took it in to keep it safe. There is a bottle in the side pocket.',
   'https://images.pexels.com/photos/18999231/pexels-photo-18999231.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-06', 'Canal district, near the bridge', 'Contains a thermos, zip pocket in the front',
   'open', true),

  ('11111111-1111-1111-1111-111111111105', '00000000-0000-0000-0000-00000000d001', 'found',
   'Sunglasses on a cafe table', 'Accessories', 'A pair of sunglasses with dark frames was forgotten on the terrace. Kept safe behind the counter.',
   'https://images.pexels.com/photos/36581424/pexels-photo-36581424.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-02', 'Old Town square', 'Dark frames, slightly scratched left lens',
   'open', true),

  ('11111111-1111-1111-1111-111111111106', '00000000-0000-0000-0000-00000000d001', 'lost',
   'Stainless steel water bottle', 'Bottle', 'Steel insulated bottle with a matte finish, lost during a morning run around the reservoir.',
   'https://images.pexels.com/photos/7815021/pexels-photo-7815021.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   '2026-12-01', 'Reservoir loop trail', 'Matte steel, sticker of a mountain on one side',
   'recovered', true)
ON CONFLICT (id) DO NOTHING;
