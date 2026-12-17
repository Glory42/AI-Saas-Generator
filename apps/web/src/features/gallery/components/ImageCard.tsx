import { memo } from "react";
import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { resolveAssetUrl } from "@/features/images/asset-url";
import { formatDate } from "@/lib/format";
import type { ImageWithGenerations } from "@/types/api";
import { latestCompletedGeneration, thumbnailUrl } from "../latest-result";

type ImageCardProps = { image: ImageWithGenerations; templateLabel: (id: string) => string; index?: number };

export const ImageCard = memo(function ImageCard({ image, templateLabel, index }: ImageCardProps) {
  const latest = latestCompletedGeneration(image);
  const count = image.generations.length;

  return (
    <Link
      to="/gallery/$imageId"
      params={{ imageId: image.id }}
      className="group block border border-border bg-card p-3 transition-colors hover:border-foreground focus-visible:border-foreground"
    >
      <div className="relative aspect-square overflow-hidden border border-foreground/15 bg-muted">
        <img
          src={resolveAssetUrl(thumbnailUrl(image))}
          alt={latest ? `${templateLabel(latest.templateId)} result` : "Original upload"}
          loading="lazy"
          className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
        />
        <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1">
          {index !== undefined ? (
            <span className="border border-foreground bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
          ) : null}
          {latest ? <Badge variant="success">Generated</Badge> : <Badge variant="warning">Original</Badge>}
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-xl leading-tight font-medium tracking-tight">
            {latest ? templateLabel(latest.templateId) : "Not generated yet"}
          </p>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
            {count} {count === 1 ? "render" : "renders"} · {formatDate(image.createdAt)}
          </p>
        </div>
        <span
          aria-hidden
          className="font-mono text-sm text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
        >
          ↗
        </span>
      </div>
    </Link>
  );
});
