// Gemini-backed match analysis for lost vs found items.
// The GEMINI_API_KEY secret is read server-side and never exposed to the browser.
// If the key is missing or the API fails, the function says so explicitly and the
// client falls back to transparent local scoring (engine: "demo").

import { corsHeaders } from '../_shared/cors.ts';

interface ItemPayload {
  name: string;
  category: string;
  description: string;
  location?: string | null;
  last_seen_date?: string | null;
  features?: string | null;
  image_url?: string | null;
}

interface AnalysisRequest {
  lost: ItemPayload;
  found: ItemPayload;
}

const MODEL = 'gemini-2.0-flash';

function buildPrompt(lost: ItemPayload, found: ItemPayload): string {
  return `You are a lost-and-found matching analyst. Compare a LOST item report with a FOUND item report and judge how likely they describe the same object.

LOST REPORT
- Name: ${lost.name}
- Category: ${lost.category}
- Description: ${lost.description}
- Location: ${lost.location ?? 'unknown'}
- Date last seen: ${lost.last_seen_date ?? 'unknown'}
- Distinctive features (private): ${lost.features ?? 'none given'}

FOUND REPORT
- Name: ${found.name}
- Category: ${found.category}
- Description: ${found.description}
- Location: ${found.location ?? 'unknown'}
- Date found: ${found.last_seen_date ?? 'unknown'}

Respond with ONLY valid JSON, no markdown fences, in exactly this shape:
{"score": <integer 0-100 confidence that both reports describe the same item>, "reasons": ["short plain-language reason", ...], "differences": ["short plain-language difference or caution", ...]}

Rules: score below 40 if categories clearly differ. Reasons should mention concrete shared details (color, material, location overlap, date proximity). Never claim certainty — these are suggestions, not confirmations.`;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as AnalysisRequest;
    if (!body?.lost?.name || !body?.found?.name) {
      return new Response(JSON.stringify({ error: 'Both a lost and a found report are required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured on the server.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const prompt = buildPrompt(body.lost, body.found);
    const geminiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 512 },
        }),
      },
    );

    if (!geminiResp.ok) {
      return new Response(
        JSON.stringify({ error: `Gemini request failed with status ${geminiResp.status}.` }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const geminiJson = await geminiResp.json();
    const text: string | undefined = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return new Response(JSON.stringify({ error: 'Gemini returned an empty analysis.' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const cleaned = text.replace(/```json|```/g, '').trim();
    let parsed: { score?: unknown; reasons?: unknown; differences?: unknown };
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return new Response(JSON.stringify({ error: 'Gemini returned unparseable output.' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score))));
    const reasons = Array.isArray(parsed.reasons)
      ? parsed.reasons.filter((r): r is string => typeof r === 'string').slice(0, 5)
      : [];
    const differences = Array.isArray(parsed.differences)
      ? parsed.differences.filter((d): d is string => typeof d === 'string').slice(0, 5)
      : [];

    if (!Number.isFinite(score) || reasons.length === 0) {
      return new Response(JSON.stringify({ error: 'Gemini analysis was incomplete.' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ score, reasons, differences, engine: 'gemini' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected server error.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
