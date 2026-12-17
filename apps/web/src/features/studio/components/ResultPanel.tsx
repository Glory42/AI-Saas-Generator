import { Link } from "@tanstack/react-router";
import { Download, TriangleAlert } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { buttonClasses } from "@/components/ui/button-variants";
import { resolveAssetUrl } from "@/features/images/asset-url";
import { CachedBadge, TierBadge } from "@/features/images/components/GenerationBadges";
import type { GenerationResult } from "@/features/images/api";
import { formatUsd } from "@/lib/format";

type ResultPanelProps = {
  result: GenerationResult | undefined;
  isGenerating: boolean;
  errorMessage: string | null;
};

export function ResultPanel({ result, isGenerating, errorMessage }: ResultPanelProps) {
  if (isGenerating) {
    return (
      <div className="flex min-h-80 flex-1 flex-col items-center justify-center gap-4 border border-border bg-background p-6 text-center">
        <Spinner size="lg" className="text-primary" label="Generating" />
        <p className="font-display text-2xl leading-tight font-medium tracking-tight">Rendering your shot…</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Pro styles can take a minute
        </p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex min-h-80 flex-1 flex-col items-center justify-center gap-3 border border-destructive border-l-4 bg-destructive/5 p-6 text-center">
        <TriangleAlert className="h-6 w-6 text-destructive" aria-hidden />
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-destructive">Render failed</p>
        <p className="max-w-sm text-sm leading-relaxed text-foreground">{errorMessage}</p>
      </div>
    );
  }

  const generation = result?.generation;
  if (!generation?.resultUrl) {
    return (
      <div className="flex min-h-80 flex-1 flex-col items-center justify-center gap-2 border border-dashed border-foreground/35 bg-background p-6 text-center">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">Output / 03</p>
        <p className="font-display text-2xl leading-tight font-medium tracking-tight">Your result appears here.</p>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Pick a style and upload a photo, then run the render.
        </p>
      </div>
    );
  }

  const resultUrl = resolveAssetUrl(generation.resultUrl);

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex min-h-80 flex-1 items-center justify-center border border-foreground/30 bg-card p-3 shadow-hard-sm">
        <img
          src={resultUrl}
          alt="Generated product shot"
          className="max-h-[28rem] w-full border border-border bg-muted object-contain"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
        <TierBadge tier={generation.modelTier} />
        {result?.cached ? <CachedBadge /> : null}
        <span>
          Cost <span className="text-foreground">{formatUsd(generation.costUsd)}</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={resultUrl} target="_blank" rel="noreferrer" download className={buttonClasses("primary")}>
          <Download className="h-4 w-4" aria-hidden /> Download
        </a>
        <Link to="/gallery/$imageId" params={{ imageId: generation.imageId }} className={buttonClasses("outline")}>
          Open in gallery
        </Link>
      </div>
    </div>
  );
}
