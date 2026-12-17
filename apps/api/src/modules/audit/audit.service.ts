import { Injectable } from "@nestjs/common";
import { toPage, type Cursor, type Page } from "../../commons/helpers/cursor.helper";
import { logger } from "../../commons/utils/logger";
import type { AuditAction } from "./constants/audit-actions.constants";
import { toAuditLogResponse } from "./helpers/audit-log-mapper.helper";
import { AuditRepository } from "./repositories/audit.repository";

export type AuditEntry = {
  actorId: string | null;
  action: AuditAction;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
};

export type AuditLogResponse = ReturnType<typeof toAuditLogResponse>;

@Injectable()
export class AuditService {
  constructor(private readonly repository: AuditRepository) {}

  // Fire-and-forget: auditing must never fail or slow down the request that triggered it.
  record(entry: AuditEntry): void {
    this.repository
      .insert({
        actorId: entry.actorId,
        action: entry.action,
        metadata: entry.metadata ?? {},
        ipAddress: entry.ipAddress ?? null,
      })
      .catch((error: unknown) => {
        logger.warn({ err: error, action: entry.action }, "Failed to write audit log");
      });
  }

  async listPage(limit: number, cursor: Cursor | null): Promise<Page<AuditLogResponse>> {
    const rows = await this.repository.listPage(limit, cursor);
    return toPage(rows, limit, toAuditLogResponse);
  }
}
