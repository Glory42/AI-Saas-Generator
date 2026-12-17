import { Injectable } from "@nestjs/common";
import { BadRequestError, NotFoundError } from "../../commons/errors/app-error";
import { decodeCursor } from "../../commons/helpers/cursor.helper";
import type { ClientInfo } from "../../commons/http/request-context";
import type { AuthUser, Role } from "../../types/auth";
import { AuditService } from "../audit/audit.service";
import { AUDIT_ACTIONS } from "../audit/constants/audit-actions.constants";
import { windowStart } from "../generations/policies/quota.policy";
import { toAuthUser } from "../users/helpers/user-mapper.helper";
import { UsersService } from "../users/users.service";
import type { AdminUsersQuery } from "./dto/admin.dto";
import { toAdminUserResponse } from "./helpers/admin-user-mapper.helper";
import { AdminRepository } from "./repositories/admin.repository";

// An admin locking themselves out (or deleting themselves) needs another admin to undo.
const assertNotSelf = (actor: AuthUser, targetId: string, action: string): void => {
  if (actor.id === targetId) throw new BadRequestError(`You cannot ${action} your own account`);
};

@Injectable()
export class AdminService {
  constructor(
    private readonly adminRepository: AdminRepository,
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
  ) {}

  async getStats() {
    const [userCounts, totalImages, generations] = await Promise.all([
      this.adminRepository.userCounts(),
      this.adminRepository.imageCount(),
      this.adminRepository.generationTotals(windowStart(new Date())),
    ]);

    return {
      totalUsers: userCounts.total,
      adminUsers: userCounts.admins,
      totalImages,
      totalGenerations: generations.total,
      cachedGenerations: generations.cached,
      failedGenerations: generations.failed,
      generationsLast24h: generations.recent,
      totalCostUsd: generations.costUsd,
    };
  }

  async listUsers(query: AdminUsersQuery) {
    const { rows, total } = await this.adminRepository.usersPage(
      query.page,
      query.pageSize,
      query.search || undefined,
    );
    const usage = await this.adminRepository.usageFor(rows.map((row) => row.id));

    return {
      items: rows.map((row) => toAdminUserResponse(row, usage.get(row.id))),
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  }

  async changeRole(actor: AuthUser, targetId: string, role: Role, client: ClientInfo): Promise<AuthUser> {
    assertNotSelf(actor, targetId, "change the role of");

    const previous = await this.adminRepository.findUser(targetId);
    if (!previous) throw new NotFoundError("User not found");

    const updated = await this.adminRepository.updateRole(targetId, role);
    if (!updated) throw new NotFoundError("User not found");

    this.auditService.record({
      actorId: actor.id,
      action: AUDIT_ACTIONS.adminRoleChanged,
      metadata: { targetUserId: targetId, previousRole: previous.role, newRole: role },
      ipAddress: client.ipAddress,
    });
    return toAuthUser(updated);
  }

  async deleteUser(actor: AuthUser, targetId: string, client: ClientInfo): Promise<void> {
    assertNotSelf(actor, targetId, "delete");

    const target = await this.adminRepository.findUser(targetId);
    if (!target) throw new NotFoundError("User not found");

    await this.usersService.deleteWithFiles(targetId);
    this.auditService.record({
      actorId: actor.id,
      action: AUDIT_ACTIONS.adminUserDeleted,
      metadata: { targetUserId: targetId, targetEmail: target.email },
      ipAddress: client.ipAddress,
    });
  }

  listAuditLogs(limit: number, cursor: string | undefined) {
    return this.auditService.listPage(limit, decodeCursor(cursor));
  }
}
