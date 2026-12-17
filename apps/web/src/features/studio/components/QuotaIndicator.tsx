import { Gauge } from "lucide-react";
import { useUsageStats } from "@/features/settings/hooks/useAccount";
import { formatRelativeHours } from "@/lib/format";
import { cn } from "@/lib/utils";

export function QuotaIndicator() {
  const { data: stats } = useUsageStats();
  if (!stats) return null;

  const { limit, used, resetsAt } = stats.quota;
  if (limit === null) {
    return (
      <p className="flex items-center gap-2 border border-border bg-card px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        <Gauge className="h-3.5 w-3.5" aria-hidden /> Unlimited renders · admin
      </p>
    );
  }

  const remaining = Math.max(0, limit - used);
  const ratio = Math.min(1, used / limit);

  return (
    <div className="flex min-w-60 flex-col gap-2 border border-border bg-card px-3 py-2">
      <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.12em]">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Gauge className="h-3.5 w-3.5" aria-hidden /> Daily quota
        </span>
        <span className="tabular-nums text-foreground">
          {remaining} / {limit} left
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Generations used today"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={used}
        className="h-2 overflow-hidden border border-foreground/30 bg-background"
      >
        <div
          className={cn("h-full", ratio >= 1 ? "bg-destructive" : ratio > 0.75 ? "bg-warning" : "bg-primary")}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      {remaining === 0 ? (
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
          Resets {formatRelativeHours(resetsAt)}
        </p>
      ) : null}
    </div>
  );
}
