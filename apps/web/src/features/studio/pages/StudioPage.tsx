import { useEffect, useState } from "react";
import { RotateCcw, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { useCreateGeneration, useUploadImage } from "@/features/images/hooks/useImages";
import { TemplatePicker } from "@/features/templates/components/TemplatePicker";
import { ImageDropzone } from "../components/ImageDropzone";
import { QuotaIndicator } from "../components/QuotaIndicator";
import { ResultPanel } from "../components/ResultPanel";

export function StudioPage() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const upload = useUploadImage();
  const generate = useCreateGeneration();

  const uploadedImage = upload.data;
  const canGenerate = Boolean(uploadedImage && templateId) && !generate.isPending;

  // Release the previous preview blob whenever it's replaced or the page unmounts.
  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFileAccepted = (file: File) => {
    setPreviewUrl(URL.createObjectURL(file));
    generate.reset();
    upload.mutate(file);
  };

  const handleGenerate = () => {
    if (!uploadedImage || !templateId) return;
    generate.mutate({ imageId: uploadedImage.id, templateId });
  };

  const handleReset = () => {
    setPreviewUrl(null);
    upload.reset();
    generate.reset();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <PageHeader
        eyebrow="Workspace / 01"
        title="Studio"
        description="Upload a product photo, choose a style and let the pipeline do the rest."
        actions={<QuotaIndicator />}
      />

      <Card className="mb-8">
        <CardHeader>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">Step 01</p>
          <CardTitle>Pick a style</CardTitle>
          <CardDescription>Flash styles are fast and inexpensive; Pro styles use the higher-quality model.</CardDescription>
        </CardHeader>
        <CardContent>
          <TemplatePicker value={templateId} onChange={setTemplateId} disabled={generate.isPending} />
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">Step 02</p>
            <CardTitle>Upload your photo</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            {previewUrl ? (
              <div className="relative flex min-h-80 flex-1 items-center justify-center overflow-hidden border border-foreground/30 bg-muted/50 p-3">
                <img src={previewUrl} alt="Original upload" className="max-h-[28rem] w-full object-contain" />
                {upload.isPending ? (
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/85 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <Spinner size="sm" className="text-primary" /> Uploading…
                  </div>
                ) : null}
              </div>
            ) : (
              <ImageDropzone onFileAccepted={handleFileAccepted} />
            )}
            {previewUrl ? (
              <Button variant="outline" onClick={handleReset} disabled={upload.isPending || generate.isPending}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Use a different photo
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">Step 03</p>
            <CardTitle>Generate</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <ResultPanel
              result={generate.data}
              isGenerating={generate.isPending}
              errorMessage={generate.error?.message ?? null}
            />
            <Button size="lg" onClick={handleGenerate} disabled={!canGenerate} loading={generate.isPending}>
              <Wand2 className="h-4 w-4" aria-hidden />
              {generate.data ? "Generate again" : "Generate"}
            </Button>
            {!uploadedImage || !templateId ? (
              <p className="text-center font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {!templateId ? "Pick a style" : "Upload a photo"} to enable generation.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
