import type { Item } from './types';

export interface MatchResult {
  score: number;
  reasons: string[];
  differences: string[];
  engine: 'gemini' | 'demo';
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'with', 'at', 'on', 'in', 'of', 'to', 'from',
  'it', 'its', 'is', 'was', 'were', 'had', 'has', 'have', 'i', 'my', 'me', 'we',
  'while', 'when', 'probably', 'looks', 'like', 'some', 'few', 'small', 'near',
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w)),
  );
}

function daysBetween(a: string | null, b: string | null): number | null {
  if (!a || !b) return null;
  const diff = Math.abs(new Date(a).getTime() - new Date(b).getTime());
  return Math.round(diff / 86400000);
}

/**
 * Transparent demo matching logic used when Gemini is unavailable.
 * Scores category, keyword overlap, location proximity and date proximity.
 * The formula is intentionally simple and explainable to the user.
 */
export function computeDemoMatch(lost: Item, found: Item): MatchResult {
  const reasons: string[] = [];
  const differences: string[] = [];
  let score = 0;

  if (lost.category === found.category) {
    score += 35;
    reasons.push(`Both items are in the same category (${lost.category}).`);
  } else {
    differences.push(`Categories differ: "${lost.category}" vs "${found.category}".`);
  }

  const lostWords = tokenize(`${lost.name} ${lost.description} ${lost.features ?? ''}`);
  const foundWords = tokenize(`${found.name} ${found.description} ${found.features ?? ''}`);
  const shared = [...lostWords].filter((w) => foundWords.has(w));
  const overlap = lostWords.size > 0 ? shared.length / Math.max(4, Math.min(lostWords.size, 12)) : 0;
  const keywordPoints = Math.min(30, Math.round(overlap * 30));
  score += keywordPoints;
  if (shared.length > 0) {
    reasons.push(
      `Descriptions share ${shared.length} distinctive detail${shared.length > 1 ? 's' : ''}, such as "${shared.slice(0, 3).join('", "')}".`,
    );
  } else {
    differences.push('Descriptions share no distinctive wording.');
  }

  const lostLoc = (lost.location ?? '').toLowerCase();
  const foundLoc = (found.location ?? '').toLowerCase();
  if (lostLoc && foundLoc) {
    const locTokens = lostLoc.split(/[,\s]+/).filter((t) => t.length > 3);
    const locOverlap = locTokens.filter((t) => foundLoc.includes(t)).length;
    if (locOverlap > 0) {
      score += 25;
      reasons.push('The reported locations overlap or are very close.');
    } else {
      score += 5;
      differences.push('Reported locations do not obviously overlap.');
    }
  } else {
    differences.push('Location information is missing on at least one report.');
  }

  const gap = daysBetween(lost.last_seen_date, found.last_seen_date);
  if (gap !== null) {
    if (gap <= 2) {
      score += 10;
      reasons.push('The dates line up closely (within 2 days).');
    } else if (gap <= 7) {
      score += 6;
      reasons.push('The dates are about a week apart, which can still fit.');
    } else {
      differences.push(`The dates are ${gap} days apart.`);
    }
  }

  score = Math.max(5, Math.min(97, score));
  if (reasons.length === 0) reasons.push('Only weak signals connect these reports.');
  return { score, reasons, differences, engine: 'demo' };
}

export function matchKey(lostId: string, foundId: string): string {
  return `${lostId}:${foundId}`;
}

export function confidenceTier(score: number): { label: string; className: string } {
  if (score >= 75) return { label: 'Strong match', className: 'badge-green' };
  if (score >= 50) return { label: 'Possible match', className: 'badge-amber' };
  return { label: 'Suggestion only', className: 'badge-slate' };
}
