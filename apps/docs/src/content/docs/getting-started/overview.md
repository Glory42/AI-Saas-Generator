---
title: Overview
description: What AI SaaS Generator does, the stack it runs on and how the repository is organised.
---

AI SaaS Generator turns ordinary product photos into marketing-ready shots. A user uploads an
**Image**, picks a **Template** (E-Commerce Clean, Instagram Promo, Lifestyle Outdoor, …) and the
API produces a **Generation** through a tiered AI pipeline with a per-user result cache and a
rolling daily quota. Admins get system stats, user management and an audit log.

## Features

- **Tiered AI pipeline:** each Template runs on a `flash` or `pro` Gemini image model, with a
  `hybrid` fallback (Gemini writes a prompt, an external renderer draws it) and a deterministic
  `local-preview` filter when no API key is configured.
- **Per-user content-addressed cache:** re-rendering the same normalized photo with the same
  Template and tier costs `$0`, returns instantly and still counts against the quota.
- **Quota and cost tracking:** a rolling 24-hour quota per non-admin user, with estimated USD cost
  recorded on every Generation and aggregated in user and admin stats.
- **Gallery:** every Image keeps every render, including failed attempts with a safe error message.
- **Hardened auth:** `httpOnly` cookie sessions with rotating refresh tokens, argon2id passwords,
  login lockout per email/IP, CORS allow-list and a trusted-origin check on mutations.
- **Admin console:** system stats, user search, role management, account deletion and audit logs.
- **Generated API docs:** the NestJS backend exposes OpenAPI, and this Astro site renders it
  interactively.

## Tech stack

| Layer | Tech |
| --- | --- |
| Runtime | Node.js 24+ (API and docs); Bun for root/web tooling |
| Backend | NestJS 12 on the Express adapter, Zod, pino |
| Database | PostgreSQL 16 (Supabase in production), Drizzle ORM + drizzle-kit migrations |
| Auth | JWT access cookie (`jose`) + rotating refresh sessions, argon2id via `@node-rs/argon2` |
| AI | Google Gemini (`@google/genai`) with tiered models and a hybrid fallback |
| Storage | Cloudinary, or local disk in development |
| Frontend | React 19 + Vite, TanStack Router + TanStack Query, Tailwind CSS v4 |
| Documentation | Astro + Starlight + Scalar API Reference |
| Testing | Vitest (API unit + HTTP integration, web), `astro check` + OpenAPI tests |
| CI | GitHub Actions with Node.js, Postgres service container, docs validation |

## Repository layout

```text
.
├── apps/
│   ├── api/          # NestJS API: domain modules, Drizzle schema + migrations, AI/storage
│   ├── web/          # React SPA: TanStack Router routes, feature folders, UI primitives
│   └── docs/         # Astro/Starlight documentation site + generated OpenAPI spec
├── docs/
│   ├── adr/          # (moved) Architecture Decision Records live in apps/docs content
│   └── agents/       # Agent workflow notes used by the repository's AI tooling
├── CONTEXT.md        # Domain glossary (Image, Generation, Template, Strategy, Cache hit…)
├── DEPLOYMENT.md     # Pointer to the self-hosting guide
├── ROADMAP.md        # Done / next roadmap
├── docker-compose.yml
└── package.json      # Root scripts for api, web and docs
```

ADRs, the API contract and all guides live in `apps/docs/src/content/docs` so the documentation
site is the single source of truth. The repository root keeps the GitHub-facing essentials:
`README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CLAUDE.md` and `CONTEXT.md`.

## Where to go next

- [Installation](/getting-started/installation/) — run the full stack locally.
- [Configuration](/getting-started/configuration/) — environment variables and provider fallbacks.
- [Architecture](/architecture/overview/) — request flow, modules and database.
- [API Reference](/api/reference/) — interactive endpoints generated from the backend.
