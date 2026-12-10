# The Lost & Found Detective

**Lost something? Let AI find it.**

A full-featured lost-and-found platform with AI-powered matching between lost reports and found reports. Built with React, Vite, Tailwind CSS, and Supabase (Postgres database, authentication, and serverless functions), with an optional Gemini API integration for real AI match analysis.

## Features

- **Landing page** — hero, animated lost/found visual, stats (labeled as illustrative demo data), how-it-works, features, CTA sections, and footer.
- **Authentication** — email/password sign up, sign in, and sign out via Supabase Auth, plus one-click **demo access** so anyone can explore the full app.
- **Dashboard** — personalized welcome, stat cards (lost, found, open cases, recovered), searchable and filterable list of your reports, and recent community activity.
- **Report lost / found item** — validated forms with image upload + inline preview, category, date, location (with suggestions), and private "distinctive features" for lost items.
- **AI Smart Matching** — the flagship. A matching scan cross-examines every lost report against every found report (same category), producing a confidence score, plain-language matching reasons, and potential differences, with side-by-side image previews and filters for category, date, and location. Uncertain matches are explicitly labeled "Suggestion", never confirmed.
- **Match details** — side-by-side comparison, confidence percentage, matching characteristics, potential differences, and a private "express interest" workflow (note + email only; no phone numbers or addresses are ever published).
- **Recovery Assistant** — a guided, chat-style walkthrough of verifying ownership, choosing a safe handover location (police station, library, supervised public space), and avoiding advance-fee scams. It never reveals private verification answers.
- **Notifications** — match alerts, interest updates, and status changes with read/unread state, per-item and mark-all-read actions.
- **Admin dashboard** — totals, lost/found/recovered/flagged counts, an auto-suspicious-report detector, search/filter, and flag/delete moderation tools.
- **Profile & settings** — display name, my reports with delete, notification preferences, and logout.

## Demo data

The database ships with ten realistic seeded reports (four lost, six found) marked with a visible "Demo" badge. Real user reports are clearly distinguishable. The landing page stats are explicitly labeled as illustrative demo figures — the app never fabricates success claims.

## AI matching: Gemini with transparent fallback

Matching runs in a serverless function (`supabase/functions/analyze-match`) that:

1. Sends both reports to **Gemini** (`gemini-2.0-flash`) when a `GEMINI_API_KEY` secret is configured server-side. The key is never exposed to the browser.
2. If the key is missing or the AI call fails, the function returns an error and the client **transparently** falls back to a local, explainable scoring engine (category, shared distinctive wording, location overlap, date proximity). Results from the fallback are labeled "Demo engine" in the UI — the app never pretends AI was used.

## Setup

1. Install dependencies: `npm install`
2. Environment variables (already pre-provisioned in Bolt; set your own for external hosting) in `.env`:

   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

   Server-side only (edge function secret, configured in the Supabase dashboard — never in frontend files):

   ```
   GEMINI_API_KEY=your-gemini-api-key
   ```

3. Database schema and seed data live in `supabase/migrations/` and are applied with the Supabase MCP tooling (`apply_migration`).
4. Run locally: `npm run dev`
5. Build: `npm run build`

## Deployment

### Bolt (this environment)

The app, database, auth, and the `analyze-match` edge function are deployed through Bolt's Supabase integration. No manual steps required.

### Any static host (Netlify, Vercel, Cloudflare Pages)

- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in the host's dashboard.
- SPA routing: add a redirect so all paths serve `index.html` (e.g. on Netlify, `/* /index.html 200` in `_redirects`).

### Google Cloud Run

Cloud Run serves containers, so use Cloud Run's source-based deploy with a container that serves the static build, or deploy via Cloud Run's "deploy from source" with a `Dockerfile` like:

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
```

with an `nginx.conf` that rewrites all routes to `index.html`:

```
server {
  listen 8080;
  location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
  }
}
```

Then:

```bash
gcloud run deploy lost-and-found-detective \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

Set the two `VITE_*` variables at build time (they are baked into the static bundle). The `GEMINI_API_KEY` stays as a Supabase edge function secret and is never included in the frontend build.

## Deployment status

The application code, database schema, seed data, and the `analyze-match` edge function are deployed and live in this environment. **Google Cloud Run deployment has not been performed** — the instructions above are prepared but not executed, since this project is hosted on Bolt's platform.

## Accessibility

Semantic HTML landmarks, labeled form fields, `aria-live` regions for toasts and assistant dialogue, keyboard-navigable modals and menus, visible focus rings, descriptive alt text, and color contrast tuned for the dark theme.

## Tech stack

React 18 + Vite + TypeScript, Tailwind CSS, lucide-react icons, Supabase (Postgres with row-level security, Auth, Edge Functions), Gemini API (optional, server-side), Sora + Inter typography.
