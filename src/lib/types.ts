export type ItemType = 'lost' | 'found';
export type ItemStatus = 'open' | 'matched' | 'recovered' | 'archived';

export interface Item {
  id: string;
  user_id: string;
  type: ItemType;
  name: string;
  category: string;
  description: string;
  image_url: string | null;
  last_seen_date: string | null;
  location: string | null;
  features: string | null;
  status: ItemStatus;
  is_demo: boolean;
  flagged: boolean;
  flag_reason: string | null;
  created_at: string;
  updated_at?: string;
}

export interface NewItemInput {
  type: ItemType;
  name: string;
  category: string;
  description: string;
  image_url?: string | null;
  last_seen_date?: string | null;
  location?: string | null;
  features?: string | null;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: 'match' | 'interest' | 'status' | 'system';
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
}

export interface MatchInterest {
  id: string;
  match_key: string;
  lost_item_id: string;
  found_item_id: string;
  from_user_id: string;
  to_user_id: string;
  message: string | null;
  contact_email: string | null;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_seed: string | null;
  is_admin: boolean;
  notify_matches: boolean;
  notify_interest: boolean;
  notify_status: boolean;
}

export const CATEGORIES = [
  'Wallet',
  'Keys',
  'Phone',
  'Backpack',
  'Accessories',
  'Bottle',
  'Electronics',
  'Documents',
  'Pet',
  'Other',
] as const;

export const CITIES = [
  'Riverside Cafe, Elm Street',
  'Central Park north entrance',
  'City bus route 12, downtown',
  'Canal district, near the bridge',
  'Old Town square',
  'Reservoir loop trail',
  'Main train station',
  'University library',
];
