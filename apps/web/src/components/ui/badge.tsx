import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  neutral: "border-border bg-background text-muted-foreground",
  primary: "border-primary bg-primary text-primary-foreground",
  accent: "border-accent bg-accent text-accent-foreground",
  success: "border-success bg-success/10 text-success",
  warning: "border-warning bg-warning/10 text-warning",
  destructive: "border-destructive bg-destructive/10 text-destructive",
} as const;

export type BadgeVariant = keyof typeof VARIANTS;

type BadgeProps = HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant };

export function Badge({ variant = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-none border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] leading-4",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
