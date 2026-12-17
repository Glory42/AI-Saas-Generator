import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { formatDateTime } from "@/lib/format";
import { useAuditLogs } from "../hooks/useAdmin";

const describeMetadata = (metadata: Record<string, unknown>): string =>
  Object.entries(metadata)
    .map(([key, value]) => `${key}: ${typeof value === "object" ? JSON.stringify(value) : String(value)}`)
    .join(" · ");

export function AuditLogList() {
  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useAuditLogs();
  const logs = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <Card>
      <CardHeader>
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">Trail</p>
        <CardTitle>Audit log</CardTitle>
        <CardDescription>Security- and cost-relevant actions, newest first.</CardDescription>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="flex justify-center py-10">
            <Spinner className="text-primary" />
          </div>
        ) : isError ? (
          <p role="alert" className="border border-destructive border-l-4 bg-destructive/5 p-3 text-sm text-destructive">
            {error.message}
          </p>
        ) : logs.length === 0 ? (
          <p className="border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
            Nothing recorded yet.
          </p>
        ) : (
          <ol className="divide-y divide-border border-t border-border">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                <time dateTime={log.createdAt} className="w-44 shrink-0 font-mono text-[10px] text-muted-foreground">
                  {formatDateTime(log.createdAt)}
                </time>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <code className="font-mono text-xs font-medium text-primary">{log.action}</code>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {log.actorEmail ?? "anonymous"}
                      {log.ipAddress ? ` · ${log.ipAddress}` : ""}
                    </span>
                  </div>
                  {Object.keys(log.metadata).length > 0 ? (
                    <p className="truncate font-mono text-[10px] text-muted-foreground">
                      {describeMetadata(log.metadata)}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        )}
        {hasNextPage ? (
          <Button variant="outline" className="mt-4 w-full" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>
            Load more
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
