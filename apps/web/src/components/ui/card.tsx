import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-none border border-border bg-card text-card-foreground", className)} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1 border-b border-border p-5 pb-4", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("font-display text-2xl font-medium leading-tight tracking-tight", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm leading-relaxed text-muted-foreground", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

type StatCardProps = { label: string; value: string; hint?: string };

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card className="border-t-2 border-t-foreground">
      <CardContent className="flex flex-col gap-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </span>
        <span className="font-display text-4xl leading-none font-medium tracking-tight tabular-nums">{value}</span>
        {hint ? <span className="font-mono text-[10px] leading-relaxed tracking-[0.04em] text-muted-foreground">{hint}</span> : null}
      </CardContent>
    </Card>
  );
}
