# Contributing to AI SaaS Generator

Thanks for taking the time to contribute. The full guide — setup, workflows, conventions, testing
and self-hosting — lives in the documentation app:

- [`apps/docs/src/content/docs/development/contributing.md`](apps/docs/src/content/docs/development/contributing.md)

In short:

```bash
bun run install:all
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env        # set JWT_ACCESS_SECRET
cp apps/web/.env.example apps/web/.env
npm --prefix apps/api run db:migrate
bun run dev                                   # API :5000 + web :5173
npm --prefix apps/docs run dev                # docs :4321
```

1. Open or pick a GitHub issue.
2. Branch from `master`: `feat/<short-name>`, `fix/<short-name>` or `refactor/<short-name>`.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org) (`feat(api): …`,
   `fix(web): …`, `docs(adr): …`).
4. Run `bun run typecheck`, `bun run lint`, `bun run test` and `bun run test:integration`
   (needs local Postgres). If the API contract changed, run `bun run docs:generate`.
5. Open a pull request that links the issue and complete the pull request template.

Guidelines:

- Never run tests or migrations against the production Supabase database; integration tests
  refuse non-local hosts with `NODE_ENV=test`.
- Follow the layer boundaries in `apps/api` and update DTOs, OpenAPI schemas/spec and docs together.
- Add tests for bug fixes and new behaviour; keep documentation in `apps/docs` rather than
  duplicating it elsewhere.
- Be respectful; all participation is covered by [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- Report security issues privately as described in [`SECURITY.md`](SECURITY.md).

Questions? Reach the maintainer at `me@gorkemkaryol.dev`.
