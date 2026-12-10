import { supabase, isSupabaseConfigured } from './supabase';
import type { Item, NewItemInput, MatchInterest } from './types';
import { computeDemoMatch, matchKey, type MatchResult } from './matching';

export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Item[];
}

export async function createItem(input: NewItemInput): Promise<Item> {
  const { data, error } = await supabase.from('items').insert(input).select().single();
  if (error) throw new Error(error.message);
  return data as Item;
}

export async function updateItem(id: string, patch: Partial<Item>): Promise<void> {
  const { error } = await supabase
    .from('items')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchInterests(): Promise<MatchInterest[]> {
  const { data, error } = await supabase.from('match_interests').select('*');
  if (error) throw new Error(error.message);
  return (data ?? []) as MatchInterest[];
}

export async function expressInterest(
  lost: Item,
  found: Item,
  fromUserId: string,
  toUserId: string,
  message: string,
  contactEmail: string,
): Promise<void> {
  const { error } = await supabase.from('match_interests').insert({
    match_key: matchKey(lost.id, found.id),
    lost_item_id: lost.id,
    found_item_id: found.id,
    to_user_id: toUserId,
    message,
    contact_email: contactEmail,
  });
  if (error) throw new Error(error.message);
}

export async function respondToInterest(id: string, status: 'accepted' | 'declined'): Promise<void> {
  const { error } = await supabase.from('match_interests').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

/**
 * Runs AI matching for one lost item against all open found reports.
 * Calls the analyze-match server function (which holds the Gemini key).
 * If the AI is unavailable, falls back to transparent local scoring.
 */
export async function findMatchesForItem(
  lost: Item,
  foundItems: Item[],
): Promise<Array<{ found: Item; result: MatchResult }>> {
  const results: Array<{ found: Item; result: MatchResult }> = [];

  for (const found of foundItems) {
    if (found.category !== lost.category) continue;
    let result: MatchResult;
    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-match`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ lost, found }),
      });
      if (!resp.ok) throw new Error(`AI request failed (${resp.status})`);
      const json = await resp.json();
      if (
        typeof json.score !== 'number' ||
        !Array.isArray(json.reasons) ||
        !Array.isArray(json.differences) ||
        (json.engine !== 'gemini' && json.engine !== 'demo')
      ) {
        throw new Error('Unexpected AI response shape');
      }
      result = json as MatchResult;
    } catch {
      result = computeDemoMatch(lost, found);
    }
    results.push({ found, result });
  }

  results.sort((a, b) => b.result.score - a.result.score);
  return results;
}
