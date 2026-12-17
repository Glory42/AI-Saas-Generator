import { Download } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-variants";
import { resolveAssetUrl } from "@/features/images/asset-url";
import { CachedBadge, GenerationStatusBadge, TierBadge } from "@/features/images/components/GenerationBadges";
import { formatDateTime, formatUsd } from "@/lib/format";
import type { Generation } from "@/types/api";

type GenerationCardProps = { generation: Generation; templateLabel: string };

export function GenerationCard({ generation, templateLabel }: GenerationCardProps) {
  const resultUrl = generation.resultUrl ? resolveAssetUrl(generation.resultUrl) : null;

  return (
    <article className="border border-border bg-card">
      <div className="flex aspect-square items-center justify-center border-b border-border bg-muted/55">
        {resultUrl ? (
          <img
            src={resultUrl}
            alt={`${templateLabel} result`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <p className="px-6 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {generation.status === "failed" ? "Attempt failed" : "Rendering…"}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-tight font-medium tracking-tight">{templateLabel}</h3>
          <GenerationStatusBadge status={generation.status} />
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
          <TierBadge tier={generation.modelTier} />
          {generation.cached ? <CachedBadge /> : null}
          <span>{formatUsd(generation.costUsd)}</span>
          <span>· {formatDateTime(generation.createdAt)}</span>
        </div>
        {generation.status === "failed" && generation.errorMessage ? (
          <p className="border border-destructive border-l-4 bg-destructive/5 p-2 text-xs leading-relaxed text-destructive">
            {generation.errorMessage}
          </p>
        ) : null}
        {resultUrl ? (
          <a href={resultUrl} target="_blank" rel="noreferrer" download className={buttonClasses("outline", "sm", "self-start")}>
            <Download className="h-3.5 w-3.5" aria-hidden /> Download
          </a>
        ) : null}
      </div>
    </article>
  );
}
