import { useId, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { ImageUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCEPTED_IMAGE_TYPES, validateUploadFile } from "@/features/images/upload-validation";

type ImageDropzoneProps = {
  onFileAccepted: (file: File) => void;
  disabled?: boolean;
};

export function ImageDropzone({ onFileAccepted, disabled = false }: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const result = validateUploadFile(file);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    onFileAccepted(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!disabled) handleFile(event.dataTransfer.files[0]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div className="flex h-full flex-col gap-2">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-describedby={error ? errorId : undefined}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-80 flex-1 cursor-pointer flex-col items-center justify-center gap-4 border-2 border-dashed p-8 text-center transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-foreground/35 bg-background hover:border-foreground hover:bg-muted/40",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <span className="flex h-14 w-14 items-center justify-center border border-foreground bg-card text-primary">
          <ImageUp className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <p className="font-display text-2xl leading-tight font-medium tracking-tight">
            Drop a product photo
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            or click to browse · JPEG / PNG / WebP · 10 MB max
          </p>
        </div>
      </div>
      {/* Kept outside the role="button" div so its own click doesn't bubble back and reopen the picker. */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-label="Upload product photo"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="border border-destructive border-l-4 bg-destructive/5 px-3 py-2 text-xs leading-relaxed text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
