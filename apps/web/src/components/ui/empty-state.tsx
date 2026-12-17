import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type EmptyStateProps = { icon: LucideIcon; title: string; description: string; action?: ReactNode };

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 border border-dashed border-foreground/35 bg-card/60 px-6 py-20 text-center">
      <span className="flex h-12 w-12 items-center justify-center border border-foreground/50 text-primary">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="font-display text-3xl font-medium tracking-tight">{title}</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}
