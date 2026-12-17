import { Badge, type BadgeVariant } from "@/components/ui/badge";
import type { GenerationStatus, ModelTier } from "@/types/api";

const STATUS: Record<GenerationStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: "Pending", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
};

export function GenerationStatusBadge({ status }: { status: GenerationStatus }) {
  const { label, variant } = STATUS[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function TierBadge({ tier }: { tier: ModelTier }) {
  return <Badge variant={tier === "pro" ? "primary" : "accent"}>{tier === "pro" ? "Pro" : "Flash"}</Badge>;
}

export function CachedBadge() {
  return <Badge variant="success">Cached · free</Badge>;
}
