import { Link } from "@tanstack/react-router";
import { docsUrl } from "@/lib/docs-url";

const FOOTER_LINK = "text-sm text-background/70 transition-colors hover:text-background hover:underline hover:underline-offset-4";

export function AppFooter() {
  return (
    <footer className="border-t-2 border-foreground bg-foreground text-background">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center bg-background font-display text-xl leading-none font-semibold text-foreground">
              P
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight">Product Studio</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-background/65">
            Ordinary product photos, rendered into marketing-ready shots with a tiered AI pipeline, a
            per-user cache and a daily quota.
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-background/45">Workspace</p>
          <ul className="mt-3 flex flex-col gap-2">
            <li>
              <Link to="/studio" className={FOOTER_LINK}>
                Studio
              </Link>
            </li>
            <li>
              <Link to="/gallery" className={FOOTER_LINK}>
                Gallery
              </Link>
            </li>
            <li>
              <Link to="/settings" className={FOOTER_LINK}>
                Settings
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-background/45">Reference</p>
          <ul className="mt-3 flex flex-col gap-2">
            <li>
              <a href={docsUrl("/")} target="_blank" rel="noreferrer" className={FOOTER_LINK}>
                Documentation ↗
              </a>
            </li>
            <li>
              <a href={docsUrl("/api/reference/")} target="_blank" rel="noreferrer" className={FOOTER_LINK}>
                API reference ↗
              </a>
            </li>
            <li>
              <a
                href="https://github.com/Glory42/ai-saas-generator"
                target="_blank"
                rel="noreferrer"
                className={FOOTER_LINK}
              >
                Source on GitHub ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-background/15">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 font-mono text-[10px] uppercase tracking-[0.12em] text-background/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Product Studio · GPL-3.0</p>
          <p>Self-hostable · OpenAPI documented</p>
        </div>
      </div>
    </footer>
  );
}
