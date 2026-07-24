# Super Saint Study Bible — Deployment Guide

This document covers how to deploy the Super Saint Study Bible application to production and development environments.

---

## Prerequisites

- **Node.js 18+** (18.17 or later recommended)
- **npm 9+** or **bun**
- **Supabase account** (free tier works for development)
- **GitHub repository** for source control
- **Vercel account** (recommended for deployment) or Docker-capable hosting

---

## Step 1: Clone & Install

```bash
git clone https://github.com/YOUR_ORG/super-saint-study-bible.git
cd super-saint-study-bible
npm install
```

If using bun (faster installs):

```bash
bun install
```

---

## Step 2: Set Up Supabase

### 2.1 Create a Supabase Project

1. Go to [app.supabase.com](https://app.supabase.com) and create a new project
2. Note your **Project URL** and **anon key** (from Settings → API)
3. Also generate a **service role key** (Settings → API) — keep this secret

### 2.2 Run Database Migrations

Migrations are located in `supabase/migrations/`. Apply them via the Supabase CLI:

```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Run migrations
supabase db push
```

Alternatively, copy the contents of `supabase/migrations/00001_initial.sql` and run it in the Supabase SQL Editor.

### 2.3 Enable Required Extensions

The migration creates these extensions. Verify they're enabled in Supabase Dashboard → Database → Extensions:

- `pgcrypto` — for UUID generation
- `pg_trgm` — for trigram-based text search

---

## Step 3: Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# AI Provider (choose one: openai, anthropic, groq)
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...
# GROQ_API_KEY=gsk_...
AI_MODEL=gpt-4o-mini

# App
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### Required Variables

| Variable | Description | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) | For admin features |
| `AI_PROVIDER` | One of: `openai`, `anthropic`, `groq` | For AI features |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GROQ_API_KEY` | API key for chosen provider | For AI features |
| `AI_MODEL` | Model name (e.g. `gpt-4o-mini`, `claude-3-haiku`) | For AI features |
| `NEXT_PUBLIC_APP_URL` | Public URL of your deployed app | For production |

---

## Step 4: Import Bible Data

The MVP ships with embedded seed data (KJV John 1–5). For the full Bible, you must import data from the `scrollmapper/bible_databases` repository.

### Seed Data (MVP — already included)

The embedded data module (`src/lib/bible/data.ts`) contains:
- 66 book metadata entries
- KJV text for John chapters 1–5
- 15 Strong's Concordance entries for the John 1 prologue
- Word-level Strong's mappings for John 1:1–18

No import is necessary for the MVP; this data is statically bundled.

### Full Bible Import (Post-MVP)

For the complete 31,102 KJV verses, WEB translation, Strong's, and cross-references, follow the import plan in `research/import-plan.md`. In summary:

1. Clone `scrollmapper/bible_databases`
2. Run the import scripts in `supabase/scripts/import/` in order:
   - `01-import-strongs.ts` (14K rows)
   - `02-import-kjv.ts` (31K verses)
   - `03-import-word-mappings.ts` (790K rows)
   - `04-import-web.ts` (31K verses)
   - `05-import-crossrefs.ts` (840K rows)
   - `06-verify.ts`

---

## Step 5: Build & Run

### Development

```bash
npm run dev
```

Opens at `http://localhost:3000`.

### Production Build

```bash
npm run build
npm start
```

The build output goes to `.next/`. The `npm start` command launches the production server on port 3000.

### Verify Everything Works

After starting the app:

1. **Homepage** loads at `/`
2. **Bible reader** — navigate to John 1 and verify verses render
3. **Word study** — tap a word in John 1:1 (e.g., "beginning") and verify the Strong's panel opens
4. **Search** — search for "love" and verify results appear
5. **AI assistant** — navigate to `/ai` and send a test query
6. **Auth** — navigate to `/auth/login` and verify the login page renders

---

## Deployment Options

### Vercel (Recommended)

1. Push your code to a GitHub repository
2. Import the project in Vercel: [vercel.com/new](https://vercel.com/new)
3. Add all environment variables from `.env.local` in Vercel's project settings
4. Set the **Framework Preset** to **Next.js**
5. Deploy

Vercel automatically handles:
- Serverless function deployment for API routes
- Edge caching for static assets
- HTTPS certificate provisioning
- Environment variable injection

### Docker

A `Dockerfile` is not included in MVP. Create one:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t sssb .
docker run -p 3000:3000 --env-file .env.local sssb
```

### Manual / VPS

1. Clone the repo on your server
2. Install Node.js 18+
3. Run `npm ci && npm run build`
4. Use a process manager like **pm2**:

```bash
npm install -g pm2
pm2 start npm --name "sssb" -- start
pm2 save
pm2 startup
```

5. Configure nginx as a reverse proxy with HTTPS:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## PWA Notes

### HTTPS Required

Service workers and the `manifest.json` require HTTPS to function. All deployment options above support HTTPS:

- **Vercel**: Automatic HTTPS
- **Docker/VPS**: Use Let's Encrypt / certbot
- **localhost**: Service workers work on `localhost` for development

### Service Worker Registration

The app registers a service worker for offline Bible reading support:

- In development (`NODE_ENV=development`): SW registration is disabled by default (controlled by `next-pwa` config in `next.config.js`)
- In production: SW is registered automatically via the `ServiceWorkerRegistration` component
- The SW caches Bible seed data for 30 days, static assets for 90 days, and uses NetworkFirst for pages

### Manifest

The `public/manifest.json` enables "Add to Home Screen":
- App name: "Super Saint Study Bible"
- Icons: SVG-based, generated at build time
- Theme: dark-mode optimized with `#0D1117` background

---

## MSG / CJB Licensing

### The Message (MSG) — NavPress

The Message translation is **copyrighted** and requires a license from NavPress for API access.

- **Publisher**: NavPress (a division of The Navigators)
- **Contact**: [navpress.com/permissions](https://navpress.com/permissions)
- **Required**: Written permission for digital distribution, API usage terms, attribution compliance
- **Status in MVP**: Provider registered in `src/lib/bible/translations.ts` but marked `isAvailable: false`. The architecture supports API-based activation once a license is secured.

### Complete Jewish Bible (CJB) — Messianic Jewish Publishers

The CJB translation is **copyrighted** and requires a license.

- **Publisher**: Messianic Jewish Publishers
- **Contact**: [messianicjewish.net](https://www.messianicjewish.net/)
- **Required**: API license agreement, per-request or flat-fee licensing, attribution compliance
- **Status in MVP**: Provider registered in `src/lib/bible/translations.ts` but marked `isAvailable: false`.

### Activation Process

When a license is secured for MSG or CJB:

1. Obtain API credentials from the publisher
2. Add API key to `.env.local` (e.g., `NAVPRESS_API_KEY=...`)
3. Create a provider adapter in `src/lib/bible/providers/`
4. Update the translation config in `src/lib/bible/translations.ts` to set `isAvailable: true`
5. The comparison UI will automatically pick up the newly available translation

---

## Troubleshooting

### `styled-jsx` module not found during `next build`

This is a known Next.js dependency issue. Fix with:

```bash
npm install styled-jsx
```

If using bun and the symlink setup, ensure `styled-jsx` is included in the node_modules.

### Supabase connection errors

- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set
- Check that your Supabase project is active (not paused)
- Verify RLS policies allow your queries (check Supabase Dashboard → Authentication → Policies)

### AI chat returns errors

- Verify `AI_PROVIDER` and the corresponding API key are set
- Check the model name (`AI_MODEL`) is valid for your provider
- Check API rate limits — the free model may have usage caps
- The AI assistant routes through `/api/ai/chat` — check server logs for detailed errors

### PWA "Add to Home Screen" not appearing

- Ensure the app is served over HTTPS
- Verify `manifest.json` is accessible at the root URL
- Check that the service worker (`/sw.js`) loads without errors in the browser console
- On iOS, the user must use Safari and manually tap "Share → Add to Home Screen"

### Seed data not loading

The MVP bundles Bible data statically in `src/lib/bible/data.ts`. If data isn't showing:

- Confirm the import path: `import { VERSES, BOOKS } from '@/lib/bible/data'`
- Check that the `@` path alias is configured in `tsconfig.json`
- For full Bible data: verify the database import completed successfully

### Build fails with TypeScript errors

- Run `npx tsc --noEmit` to see all type errors
- Common issues: missing environment variables, wrong Supabase version types
- The codebase targets `es2017` and uses `bundler` module resolution

---

## Environment Summary

| Environment | URL | Supabase | AI Provider |
|---|---|---|---|
| **Local** | `http://localhost:3000` | Local Supabase or project dev instance | Configurable |
| **Preview** | Vercel preview URL | Shared dev Supabase | Staging API keys |
| **Production** | `https://your-app.vercel.app` | Production Supabase | Production API keys |

---

## Support

For issues with the deployment process, contact the engineering team through the project's GitHub Issues.
