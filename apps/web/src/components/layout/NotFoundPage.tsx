import { Link } from "@tanstack/react-router";
import { buttonClasses } from "@/components/ui/button-variants";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-primary">Error / 404</p>
      <h1 className="font-display text-5xl leading-[0.95] font-medium tracking-tight sm:text-6xl">Nothing in frame.</h1>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        This page doesn&apos;t exist or was moved. Head back to the studio to keep working.
      </p>
      <Link to="/" className={buttonClasses("primary", "md", "mt-2")}>
        Back home
      </Link>
    </div>
  );
}
