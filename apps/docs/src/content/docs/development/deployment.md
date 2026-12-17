---
title: Self-hosting
description: Deploy the API on Node.js, the web SPA, the docs site and a PostgreSQL 16 database.
---

The original hosted demo (Supabase database, Render API, Cloudinary storage, static web host) has
been shut down. This guide sets up your own copy; repeat the original setup on your accounts or
swap any piece for an alternative:

| Piece | Original | Alternatives |
| --- | --- | --- |
| Database | Supabase | Any Postgres 16: Neon, Railway, RDS, your own Docker container |
| API | Render | Any Node.js Docker host: Fly.io, Railway, Koyeb, a VPS |
| Image files | Cloudinary | None built in; add a `StorageProvider` (ADR 0004) for S3 or R2 |
| Web app | Static host | Vercel, Netlify, Cloudflare Pages, any static file server |
| Docs | Static host | Cloudflare Pages, Netlify, Vercel, GitHub Pages, any static file server |

Examples below use `https://app.example.com` for the web app, `https://api.example.com` for the
API and `https://docs.example.com` for the documentation site.

## 1. Database (Supabase)

1. Create a Supabase project.
2. Go to **Project Settings → Database → Connection string → Transaction pooler** and copy the
   URI (port `6543`). Append `?sslmode=require`; this is `DATABASE_URL`.
3. No Supabase API keys are needed; the API only speaks Postgres. Migrations enable row-level
   security on every table, so the anon key cannot read anything through Supabase's REST API
   (ADR 0005).

Any other Postgres 16 database works the same way.

## 2. Cloudinary and Gemini

- Copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` from Cloudinary.
- Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/).
- Production refuses to boot without both providers configured.

## 3. API (Node.js Docker image)

Build `apps/api/Dockerfile` with `apps/api` as the build context. The image installs npm
dependencies, runs `nest build`, prunes dev dependencies, and on start runs the compiled migration
runner before `node dist/main.js`. Use `/api/health/ready` as the health check path.

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Supabase transaction pooler URI from step 1 |
| `JWT_ACCESS_SECRET` | 32+ random characters (`openssl rand -base64 48`) |
| `CORS_ORIGIN` | `https://app.example.com` (comma-separate extra origins) |
| `PUBLIC_API_URL` | `https://api.example.com` |
| `GEMINI_API_KEY` | From Google AI Studio |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From Cloudinary |

Optional: `API_RATE_LIMIT`, `CREDENTIAL_RATE_LIMIT`, `GENERATION_DAILY_LIMIT`,
`HYBRID_RENDERER`, `GEMINI_*_MODEL`, `DATABASE_POOL_MAX`. See
[Configuration](/getting-started/configuration/). In production the API requires Gemini and
Cloudinary credentials.

The API trusts one proxy hop for client IPs (`trust proxy = 1` in `apps/api/src/app.ts`), matching
most PaaS hosts; adjust it if your topology differs.

## 4. Web app

```bash
cd apps/web
bun install
VITE_API_BASE_URL=https://api.example.com \
VITE_DOCS_URL=https://docs.example.com \
bun run build
```

Serve `apps/web/dist` as a single-page app: rewrite every unknown path to `/index.html`.

## 5. Documentation site

Regenerate the OpenAPI spec with the production API URL, validate it and build the static docs:

```bash
PUBLIC_API_URL=https://api.example.com \
DOCS_SITE_URL=https://docs.example.com \
npm --prefix apps/api run docs:generate

npm --prefix apps/docs run test
DOCS_SITE_URL=https://docs.example.com npm --prefix apps/docs run build
```

Serve `apps/docs/dist` as a static site. It is completely independent of the API and web app;
`public/openapi.json` is copied into the build and the interactive reference loads it in the
browser. The docs site can also be hosted publicly while the app requires login.

## 6. Make an admin

Register through the web app, then promote yourself once in the Supabase SQL editor:

```sql
update users set role = 'admin' where email = 'you@example.com';
```

After that, admins can promote other users from the admin console.

## Cookies across domains

In production, session cookies are `SameSite=None; Secure`. Chrome and Firefox accept them when
the web app and API are on unrelated domains, but Safari blocks third-party cookies. Serve both
from the same site (`app.example.com` and `api.example.com`) to keep cookies first-party in every
browser.
