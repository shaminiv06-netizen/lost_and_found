# Project memory

## Product intent & audience

- "THE LOST & FOUND DETECTIVE" — hackathon-grade AI lost & found platform reuniting people with belongings via AI image/description matching.
- Tagline: "Lost something? Let AI find it." Hero: "Lost it? Let's find it."
- Built with Vite + React (JS), modern CSS, Lucide icons; routing installed via react-router.
- Backend: Gemini server function for matching (AI analysis + demo fallback), Supabase-hosted DB with seeded demo data, owner-only write rules. Firebase auth/Firestore/Storage were requested but implementation landed on Supabase + demo auth.
- Full 11-area feature set implemented: landing, auth (incl. one-click demo access), dashboard, lost/found report forms (validation, image preview), smart matching, match details, recovery assistant, notifications, admin moderation, profile/settings.

## Brand personality & voice

- Detective/assistant persona: helpful, clever, trustworthy.
- Honest about AI: demo-matched results labeled "Demo engine"; demo data badged as demo; no fake success claims or statistics without disclosure.
- Plain-language match explanations ("matching reasons").

## Visual design & UX direction

- Premium SaaS aesthetic on dark midnight navy (#080B18); accents: electric purple (#8B5CF6), cyan (#22D3EE), blue gradients.
- Glassmorphism cards, soft borders, elegant shadows, rounded corners, gradient buttons.
- Spacious layout, consistent design system, smooth hover/micro-interactions/subtle transitions.
- Polished empty states, icons/illustrations, animated "lost meets found" hero visual.
- Fully responsive; accessible: semantic HTML, keyboard nav, contrast, labels, alt text.
- Side-by-side image comparison pattern for match details.

## Decisions, constraints & rationale

- Global build conventions live in `.bolt/prompt` (JSX + Tailwind, lucide-react icons only, `@/` alias) — not restated here.
- Gemini API key kept server-side via a deployed server function; frontend never touches secrets.
- Transparent demo matching engine (scores category, shared details, location, dates) when key absent; switches to real Gemini with no code changes once `GEMINI_API_KEY` secret is configured (key not yet added to project secrets).
- Demo data persisted (local storage / seeded DB) so app looks populated; 10 seeded reports (wallet, keys, phone, backpack pairs) badged as demo.
- Safe contact workflow: express-interest button; no public exposure of phones/addresses; recovery via trusted institution or supervised public location.
- MVP-first: working impressive demo over complexity.

## Open questions & assumptions

- `GEMINI_API_KEY` not yet configured as a project secret — matching runs on demo engine until added.
- Cloud Run deployment not done (app runs on Bolt hosting); README has instructions but deployment is not claimed complete.
- GitHub repo not created/connected; code ready to commit.
- Assumption: Firebase auth may be replaced by the Supabase/demo auth actually implemented — confirm desired auth provider if cloud credentials become available.