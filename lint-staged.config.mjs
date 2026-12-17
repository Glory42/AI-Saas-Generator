// Run each app's own scripts from its directory so ESLint resolves its config's file globs correctly.
export default {
  "apps/api/**/*.ts": () => ["npm --prefix apps/api run lint", "npm --prefix apps/api run lint:arch"],
  "apps/web/**/*.{ts,tsx}": () => ["npm --prefix apps/web run lint"],
  "apps/docs/**/*.{ts,tsx,mjs,astro}": () => ["npm --prefix apps/docs run typecheck"],
};
