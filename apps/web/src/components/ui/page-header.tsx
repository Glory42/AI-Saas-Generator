import type { ReactNode } from "react";

type PageHeaderProps = { title: string; eyebrow?: string; description?: string; actions?: ReactNode };

export function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-10 flex flex-col gap-5 border-b-2 border-foreground pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        ) : null}
        <h1 className="font-display text-4xl leading-[0.95] font-medium tracking-tight sm:text-5xl">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
