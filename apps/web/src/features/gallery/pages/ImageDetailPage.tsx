import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Download, Trash2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button-variants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/page-header";
import { PageSpinner } from "@/components/ui/spinner";
import { resolveAssetUrl } from "@/features/images/asset-url";
import { useCreateGeneration, useDeleteImage, useImage } from "@/features/images/hooks/useImages";
import { TemplatePicker } from "@/features/templates/components/TemplatePicker";
import { useTemplateLookup } from "@/features/templates/hooks/useTemplates";
import { formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { GenerationCard } from "../components/GenerationCard";

export function ImageDetailPage({ imageId }: { imageId: string }) {
  const navigate = useNavigate();
  const { data: image, isPending, isError, error } = useImage(imageId);
  const lookupTemplate = useTemplateLookup();
  const generate = useCreateGeneration();
  const deleteImage = useDeleteImage();
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (isPending) return <PageSpinner label="Loading image…" />;
  if (isError) {
    return (
      <p role="alert" className="mx-auto max-w-6xl px-4 py-10 text-destructive">
        {error.message}
      </p>
    );
  }

  const originalUrl = resolveAssetUrl(image.originalUrl);

  const handleGenerate = () => {
    if (!templateId) return;
    generate.mutate(
      { imageId, templateId },
      { onSuccess: ({ cached }) => toast.success(cached ? "Served from cache — no charge." : "Generation complete.") },
    );
  };

  const handleDelete = () =>
    deleteImage.mutate(imageId, {
      onSuccess: async () => {
        toast.success("Image deleted.");
        await navigate({ to: "/gallery" });
      },
    });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <Link to="/gallery" className={buttonClasses("ghost", "sm", "mb-5")}>
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to gallery
      </Link>

      <PageHeader
        eyebrow="Archive / Image record"
        title="Your product photo"
        description={`Uploaded ${formatDateTime(image.createdAt)} · ${image.width}×${image.height}px`}
        actions={
          <>
            <a href={originalUrl} target="_blank" rel="noreferrer" download className={buttonClasses("outline", "sm")}>
              <Download className="h-3.5 w-3.5" aria-hidden /> Original
            </a>
            <Button variant="destructive" size="sm" onClick={() => setConfirmingDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className="h-fit overflow-hidden">
          <img src={originalUrl} alt="Original upload" className="w-full border-b border-border bg-muted/50 object-contain" />
          <CardContent className="flex flex-col gap-2">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Original upload · normalized WebP
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              EXIF orientation is applied and location/camera metadata is stripped on upload.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">Render / New style</p>
            <CardTitle>Render in another style</CardTitle>
            <CardDescription>
              The same photo and style again is served from your cache for free, and still counts toward quota.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <TemplatePicker value={templateId} onChange={setTemplateId} disabled={generate.isPending} />
            <Button onClick={handleGenerate} disabled={!templateId} loading={generate.isPending} className="self-start">
              <Wand2 className="h-3.5 w-3.5" aria-hidden /> Generate
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 mb-5 flex items-baseline justify-between border-b border-border pb-3">
        <h2 className="font-display text-3xl font-medium tracking-tight">Generations</h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {image.generations.length} {image.generations.length === 1 ? "record" : "records"}
        </span>
      </div>
      {image.generations.length === 0 ? (
        <p className="border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nothing rendered yet. Pick a style above.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {image.generations.map((generation) => (
            <GenerationCard
              key={generation.id}
              generation={generation}
              templateLabel={lookupTemplate(generation.templateId)?.label ?? generation.templateId}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmingDelete}
        onClose={() => setConfirmingDelete(false)}
        onConfirm={handleDelete}
        isPending={deleteImage.isPending}
        title="Delete this image?"
        description="The photo and all of its generations will be removed permanently."
        confirmLabel="Delete image"
      />
    </div>
  );
}
