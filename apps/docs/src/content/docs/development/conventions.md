---
title: Conventions
description: Code style, TypeScript/Zod rules, layering, database and frontend conventions.
---

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org) scoped to the area:
  `feat(api): …`, `fix(web): …`, `refactor(images): …`, `docs(adr): …`.
- Branch from `master` using `feat/<short-name>`, `fix/<short-name>` or `refactor/<short-name>`.
- Link the issue in the pull request body and complete the pull request template checklist.

## TypeScript and validation

- Strict TypeScript; no `any`, no `@ts-ignore`, no non-null `!` on external data. Parse external
  input and API responses with Zod.
- One comment line max per comment; explain *why*, not *what*.
- Max 300 lines per backend file and 330 per frontend file (ESLint `max-lines`).
- New list endpoints are paginated from day one and bounded server-side.
- Independent awaits go in `Promise.all`; never run a query per row in a loop.

## Backend layering (`apps/api`)

- Follow NestJS conventions: modules with `@Module`, controllers with decorators, constructor
  dependency injection, `@Injectable()` services and repositories. No static service classes.
- Controllers must not import repositories or the database directly.
- Repositories run Drizzle queries only and must not import services, controllers or another
  module's services.
- Services own business rules and throw `AppError` subclasses; they never call `res.status(...)`
  or import controllers.
- DTOs, policies and helpers must not import services, repositories or controllers.
- Apply auth with `@UseGuards(AuthGuard)` (plus `AdminGuard` for admin routes); ownership belongs
  in services. Validate params/query/body with `ZodValidationPipe` and `strictObject` DTO schemas.
- Validation rules run through `npm run lint:arch`.

## Database (`apps/api`)

- Edit `*.entity.ts`, then run `npm run db:generate`; never hand-edit migration snapshots.
- Index every new column used in `WHERE` or `JOIN` in its entity.
- Every table in `public` must have RLS enabled (the integration suite checks `pg_tables`).
- Use the Supabase transaction pooler connection string in production; tests must never touch it.

## Frontend (`apps/web`)

- Feature folders contain `api.ts`, `hooks/`, `components/` and `pages/`.
- Route files stay thin: guards in `beforeLoad`, prefetch with `loader` + `ensureQueryData`,
  search validation with `validateSearch`.
- Use `apiRequest<T>()` only, parse with Zod schemas from `types/api.ts`, and invalidate the
  narrowest query key that changed.
- Styling uses Tailwind CSS v4 tokens from `src/index.css` and `cn()` for conditional classes; no
  hardcoded hex colours in components.

## Documentation (`apps/docs`)

- Docs content lives in `apps/docs/src/content/docs`; architecture decisions go under
  `architecture/adr/` with a numbered filename.
- Never hand-edit `apps/docs/public/openapi.json`; regenerate it from the API (`docs:generate`).
- Keep API semantics that OpenAPI cannot express (auth cookies, error code meanings, quota/cache
  rules) in `api/overview.md`.

## Tooling

- API and docs use Node.js 24+ and npm with committed lockfiles.
- All apps use Node.js 24+ and npm with committed lockfiles; do not add yarn lockfiles.
- The pre-commit hook runs `lint-staged` for changed app files.
