import { cn } from "@/lib/utils";

const VARIANTS = {
  primary:
    "border border-foreground bg-primary text-primary-foreground shadow-hard hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_var(--color-foreground)] active:translate-x-0 active:translate-y-0 active:shadow-none",
  secondary: "border border-foreground bg-foreground text-background hover:bg-primary hover:border-primary",
  outline: "border border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background",
  ghost: "border border-transparent bg-transparent text-foreground hover:border-foreground/30 hover:bg-muted",
  destructive:
    "border border-foreground bg-destructive text-destructive-foreground shadow-hard hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_var(--color-foreground)] active:translate-x-0 active:translate-y-0 active:shadow-none",
} as const;

const SIZES = {
  sm: "h-8 px-3 text-[11px]",
  md: "h-10 px-4 text-xs",
  lg: "h-12 px-6 text-sm",
  icon: "h-9 w-9 p-0",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export const buttonClasses = (
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-none font-mono font-medium uppercase tracking-[0.08em] transition-all duration-150",
    "disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
