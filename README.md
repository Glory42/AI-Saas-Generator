# AI SaaS Generator

Turn ordinary product photos into marketing-ready shots. Upload a photo, pick a style, and get an
AI-rendered result you can download and revisit later.

> **Status:** this project used to run live, with the database on Supabase and the API on Render.
> That deployment has been shut down, so there is no hosted demo. The code is complete, though:
> clone it and run it locally in a few minutes with no API keys. Or deploy your own copy on the
> same services or any alternatives (see the self-hosting guide in the docs).

## Features

- **Tiered AI pipeline:** each style runs on a `flash` or `pro` Gemini image model with a hybrid
  fallback; without keys a deterministic local preview renders every template.
- **Content-addressed cache:** re-rendering the same photo with the same style costs nothing.
- **Quotas and cost tracking:** rolling 24-hour generation quota per user, estimated USD cost on
  every generation and aggregated user/admin stats.
- **Gallery:** every photo keeps all its renders, including failed attempts.
- **Admin console:** system stats, user management and an audit log of security-relevant actions.
- **Hardened auth:** `httpOnly` cookie sessions with rotating refresh tokens, argon2id passwords,
  login lockout, CORS allow-list and a trusted-origin check on mutations.
- **Generated API docs:** the NestJS API exposes OpenAPI, rendered interactively by the docs site.

## Tech stack

| Layer | Tech |
| --- | --- |
| Runtime | Node.js 24+ (API and docs); Bun for root/web tooling |
| Backend | NestJS 12 on the Express adapter, Zod, pino |
| Database | PostgreSQL 16 (Supabase in production), Drizzle ORM + migrations, RLS on every table |
| Auth | JWT access cookie (`jose`) + rotating refresh sessions, argon2id via `@node-rs/argon2` |
| AI | Google Gemini (`@google/genai`) with tiered models and a hybrid fallback |
| Storage | Cloudinary, or local disk in development |
| Frontend | React 19 + Vite, TanStack Router, TanStack Query, Tailwind CSS v4 |
| Documentation | Astro + Starlight + Scalar API Reference |

## Quick start

Prerequisites: Node.js 24+, Bun (root/web tooling) and Docker.

```bash
git clone https://github.com/Glory42/ai-saas-generator.git
cd ai-saas-generator
bun run install:all

docker compose up -d postgres
cp apps/api/.env.example apps/api/.env        # set JWT_ACCESS_SECRET (openssl rand -base64 48)
cp apps/web/.env.example apps/web/.env
npm --prefix apps/api run db:migrate

bun run dev                                   # API :5000 + web :5173
npm --prefix apps/docs run dev                # docs :4321
```

Open <http://localhost:5173> and create an account. To see the admin console, promote yourself:

```bash
docker compose exec postgres psql -U aisg -d aisg \
  -c "update users set role = 'admin' where email = 'you@example.com';"
```

No Gemini or Cloudinary account is needed locally. Without keys the API renders with a
deterministic local filter per template and stores files on disk. Add `GEMINI_API_KEY` and the
`CLOUDINARY_*` variables to `apps/api/.env` to use the real services.

## Documentation

Full documentation lives in [`apps/docs`](apps/docs) and is the single source of truth for the
project:

- **Docs site:** `npm --prefix apps/docs run dev` → <http://localhost:4321> (static build:
  `npm --prefix apps/docs run build`)
- **Getting started:** installation, configuration and local workflows
- **Architecture:** system, frontend, backend, database and ADRs
- **Development:** workflows, conventions, testing, self-hosting and contributing
- **API reference:** interactive Scalar reference generated from the NestJS OpenAPI spec
  (`GET /api/openapi.json`; regenerate the checked-in spec with `bun run docs:generate`)

The docs site is independently runnable and deployable, and is linked from the web app navigation
and footer.

## Quality checks

```bash
bun run typecheck           # API + web + docs
bun run lint                # ESLint + API architecture boundaries
bun run test                # API unit + web + docs OpenAPI tests
bun run test:integration    # API HTTP tests against the local Postgres
bun run build               # API + web + docs production builds
```

CI runs all of the above on every pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).

## Contact

Questions? Reach me at `me@gorkemkaryol.dev`.
