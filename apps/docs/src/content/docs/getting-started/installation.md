---
title: Installation
description: Prerequisites and local setup for the API, web app and documentation site.
---

## Prerequisites

- **Node.js 24+** and npm for the API and docs apps.
- **Bun** for the root/web tooling (the web app is built and tested with Bun).
- **Docker** for the local PostgreSQL container that stands in for Supabase.

No Gemini or Cloudinary account is needed to run locally: without keys the API uses the
deterministic `local-preview` strategy and stores files on disk under `apps/api/storage/`.

## 1. Install dependencies

```bash
git clone https://github.com/Glory42/ai-saas-generator.git
cd ai-saas-generator
bun run install:all
```

`install:all` installs root/web dependencies with Bun and runs `npm ci` in `apps/api` and
`apps/docs`, so each app owns its own lockfile and scripts.

## 2. Start Postgres and configure environments

```bash
docker compose up -d postgres

cp apps/api/.env.example apps/api/.env
# set JWT_ACCESS_SECRET, e.g.:
openssl rand -base64 48

cp apps/web/.env.example apps/web/.env
```

The local Postgres listens on `localhost:5433` (credentials `aisg` / `aisg`, database `aisg`).
`apps/api/.env.example` documents every optional variable; only `DATABASE_URL` and
`JWT_ACCESS_SECRET` are required in development.

## 3. Apply migrations

```bash
npm --prefix apps/api run db:migrate
```

The API also applies pending migrations before starting in Docker (see
[Self-hosting](/development/deployment/)).

## 4. Run the apps

In separate terminals, or with the root scripts:

```bash
bun run dev                    # API on :5000 + web on :5173
npm --prefix apps/docs run dev # docs site on :4321
```

Or run each independently:

```bash
npm --prefix apps/api run dev  # Nest watch mode, http://localhost:5000
cd apps/web && bun run dev     # Vite, http://localhost:5173 (proxies /api to :5000)
```

Open <http://localhost:5173> and create an account. The API's interactive OpenAPI reference is
served by the docs site at <http://localhost:4321/api/reference/> and the raw spec is also
available from `http://localhost:5000/api/openapi.json`.

## 5. Make yourself an admin

Register through the web app, then promote the account once in Postgres:

```bash
docker compose exec postgres psql -U aisg -d aisg \
  -c "update users set role = 'admin' where email = 'you@example.com';"
```

After that, admins can promote other users from the admin console. There is deliberately no API
for self-promotion.

## Production

To deploy your own copy, see [Self-hosting](/development/deployment/). The API runs from a
Node.js Docker image, the web app is a static Vite build and the docs app is a static Astro build
that can be hosted independently.
