import { Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { TierBadge } from "@/features/images/components/GenerationBadges";
import { cn } from "@/lib/utils";
import { useTemplates } from "../hooks/useTemplates";

type TemplatePickerProps = {
  value: string | null;
  onChange: (templateId: string) => void;
  disabled?: boolean;
};

export function TemplatePicker({ value, onChange, disabled = false }: TemplatePickerProps) {
  const { data: templates, isPending, isError } = useTemplates();

  if (isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <p className="text-sm text-destructive">Couldn&apos;t load styles. Refresh to try again.</p>;
  }

  return (
    <div role="radiogroup" aria-label="Style" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template, index) => {
        const selected = template.id === value;
        return (
          <button
            key={template.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(template.id)}
            className={cn(
              "relative flex flex-col gap-2 border p-4 pr-7 text-left transition-colors",
              "disabled:cursor-not-allowed disabled:opacity-60",
              selected
                ? "border-foreground bg-primary/5 shadow-hard-sm"
                : "border-border bg-card hover:border-foreground hover:bg-muted/40",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-xl leading-tight font-medium tracking-tight">
                  {template.label}
                </span>
              </span>
              <TierBadge tier={template.modelTier} />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{template.description}</p>
            {selected ? (
              <Check className="absolute right-2.5 bottom-3 h-4 w-4 text-primary" aria-hidden />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
