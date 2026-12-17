import { Skeleton } from "@/components/ui/skeleton";
import { TierBadge } from "@/features/images/components/GenerationBadges";
import { useTemplates } from "@/features/templates/hooks/useTemplates";

export function TemplateShowcase() {
  const { data: templates, isPending, isError } = useTemplates();

  if (isPending) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-32" />
        ))}
      </div>
    );
  }
  if (isError || templates.length === 0) return null;

  return (
    <ol className="grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-10">
      {templates.map((template, index) => (
        <li key={template.id} className="border-b border-border py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-2xl leading-tight font-medium tracking-tight">{template.label}</h3>
            </div>
            <TierBadge tier={template.modelTier} />
          </div>
          <p className="mt-2 pl-7 text-sm leading-relaxed text-muted-foreground">{template.description}</p>
          <p className="mt-2 pl-7 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80">
            {template.id}
          </p>
        </li>
      ))}
    </ol>
  );
}
