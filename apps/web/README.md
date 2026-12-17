# @aisg/web

React 19 + Vite SPA built with TanStack Router, TanStack Query and Tailwind CSS v4.
Architecture and conventions live in the docs app
([`apps/docs/src/content/docs/architecture/frontend.md`](../../apps/docs/src/content/docs/architecture/frontend.md));
the API contract is generated from the NestJS backend into `apps/docs/public/openapi.json`.

## Setup

```bash
npm install
npm run dev              # http://localhost:5173, proxies /api to VITE_API_PROXY_TARGET
npm run routes:generate  # regenerate src/routeTree.gen.ts after touching src/routes/
npm run typecheck        # tsr generate + tsc -b
npm run lint             # ESLint (max 330 lines per file)
npm run test             # Vitest
npm run build            # production bundle in dist/
```

Copy `.env.example` to `.env` if you need to override `VITE_API_PROXY_TARGET` or set
`VITE_DOCS_URL` for the docs link shown in the navbar and footer.
