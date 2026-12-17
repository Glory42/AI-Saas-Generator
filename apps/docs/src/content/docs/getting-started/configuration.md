---
title: Configuration
description: Environment variables for the API, web app and documentation site.
---

## API (`apps/api/.env`)

The NestJS API validates the environment with Zod through `@nestjs/config` at boot. Invalid or
missing required values stop startup with a readable list of issues.

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` enables production checks and secure cookies |
| `PORT` | `5000` | HTTP port |
| `DATABASE_URL` | — | **Required.** PostgreSQL connection string. Use the Supabase transaction pooler URI (`:6543`, `?sslmode=require`) in production |
| `DATABASE_POOL_MAX` | `5` | Keep small when using the Supabase pooler |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allow-list for CORS and the mutation `Origin` check |
| `PUBLIC_API_URL` | `http://localhost:5000` | Base URL used for local file URLs and the OpenAPI server |
| `API_RATE_LIMIT` | `300` | Requests per 15 minutes per IP under `/api` |
| `CREDENTIAL_RATE_LIMIT` | `30` | Requests per 15 minutes per IP for login/register |
| `JWT_ACCESS_SECRET` | — | **Required.** At least 32 characters (`openssl rand -base64 48`) |
| `JWT_ACCESS_TTL_SECONDS` | `900` | Access cookie lifetime |
| `REFRESH_TOKEN_TTL_SECONDS` | `2592000` | Refresh session lifetime (30 days) |
| `AUTH_ACCESS_COOKIE_NAME` | `aisg_access` | Access cookie name |
| `AUTH_REFRESH_COOKIE_NAME` | `aisg_refresh` | Refresh cookie name |
| `AI_PROVIDER` | `auto` | `auto`, `gemini` or `local` |
| `GEMINI_API_KEY` | — | Required for Gemini/hybrid strategies; production requires it |
| `GEMINI_FLASH_IMAGE_MODEL` | `gemini-2.5-flash-image` | Model for `flash` templates |
| `GEMINI_PRO_IMAGE_MODEL` | `gemini-3-pro-image-preview` | Model for `pro` templates |
| `GEMINI_PROMPT_MODEL` | `gemini-2.5-flash` | Prompt model for the hybrid fallback |
| `HYBRID_RENDERER` | `pollinations` | `pollinations` or `none` to disable the hybrid fallback |
| `GENERATION_DAILY_LIMIT` | `20` | Rolling 24-hour quota for non-admin users (cache hits count) |
| `STORAGE_PROVIDER` | `auto` | `auto`, `cloudinary` or `local` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | — | Production requires all three |
| `LOCAL_STORAGE_DIR` | `./storage` | Local disk directory when using the local storage provider |

### Provider resolution

- `AI_PROVIDER=auto` uses Gemini when `GEMINI_API_KEY` is set, otherwise `local-preview`.
- `STORAGE_PROVIDER=auto` uses Cloudinary when all three Cloudinary variables are set, otherwise
  local disk served from `/api/files/*`.
- In `NODE_ENV=production` the API refuses to boot without `GEMINI_API_KEY` and Cloudinary
  credentials.
- Integration tests set `NODE_ENV=test`, ignore `.env`, and refuse any `DATABASE_URL` whose host
  is not localhost.

## Web app (`apps/web/.env`)

| Variable | Default | Notes |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `""` | Empty in dev so Vite proxies `/api` to the API; set to the API origin in production |
| `VITE_DOCS_URL` | `http://localhost:4321` | URL of the documentation site linked from the app navigation and footer |

## Documentation site (`apps/docs`)

| Variable | Default | Notes |
| --- | --- | --- |
| `DOCS_SITE_URL` | `http://localhost:4321` | Canonical Astro site URL used for build metadata |
| `PUBLIC_API_URL` | `http://localhost:5000` | Used when generating `public/openapi.json`; set it before running `npm --prefix apps/api run docs:generate` |

### Regenerating the OpenAPI spec

The API's controllers and Zod DTOs are the source of truth for the HTTP contract. Regenerate the
spec checked into the docs app after changing an endpoint or schema:

```bash
npm --prefix apps/api run docs:generate
npm --prefix apps/docs run test
```

`docs:generate` builds the Nest app, calls `SwaggerModule.createDocument`, merges the Zod-derived
component schemas and writes `apps/docs/public/openapi.json`. The same document is served live by
`GET /api/openapi.json`.
