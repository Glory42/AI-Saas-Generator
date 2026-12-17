import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type RouteErrorBoundaryProps = ErrorComponentProps & { title?: string };

export function RouteErrorBoundary({ error, reset, title = "Something went wrong" }: RouteErrorBoundaryProps) {
  const router = useRouter();
  const queryErrorResetBoundary = useQueryErrorResetBoundary();

  const retry = async () => {
    queryErrorResetBoundary.reset();
    reset();
    await router.invalidate();
  };

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex h-12 w-12 items-center justify-center border border-destructive text-destructive">
        <TriangleAlert className="h-5 w-5" aria-hidden />
      </span>
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-destructive">Unexpected error</p>
      <h1 className="font-display text-4xl leading-tight font-medium tracking-tight">{title}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {error instanceof Error ? error.message : "An unexpected error occurred."}
      </p>
      <Button onClick={retry} className="mt-2">
        Try again
      </Button>
    </div>
  );
}
