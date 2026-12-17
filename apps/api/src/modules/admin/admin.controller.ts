import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Query, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AdminGuard } from "../../commons/guards/admin.guard";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { CursorQuerySchema, IdParamsSchema, type CursorQuery } from "../../commons/validation/common.schemas";
import { toUserResponse } from "../users/helpers/user-mapper.helper";
import { AdminService } from "./admin.service";
import { AdminUsersQuerySchema, UpdateRoleSchema, type AdminUsersQuery } from "./dto/admin.dto";
import type { Role } from "../../types/auth";

@Controller("api/admin")
@UseGuards(AuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("stats")
  async stats() {
    return { stats: await this.adminService.getStats() };
  }

  @Get("users")
  async listUsers(@Query(new ZodValidationPipe(AdminUsersQuerySchema)) query: AdminUsersQuery) {
    return this.adminService.listUsers(query);
  }

  @Patch("users/:id/role")
  async changeRole(
    @Req() req: Request,
    @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(UpdateRoleSchema)) body: { role: Role },
  ) {
    const { user } = getAuth(req);
    const updated = await this.adminService.changeRole(user, params.id, body.role, getClientInfo(req));
    return { user: toUserResponse(updated) };
  }

  @Delete("users/:id")
  @HttpCode(204)
  async deleteUser(
    @Req() req: Request,
    @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string },
  ): Promise<void> {
    const { user } = getAuth(req);
    await this.adminService.deleteUser(user, params.id, getClientInfo(req));
  }

  @Get("audit-logs")
  async auditLogs(@Query(new ZodValidationPipe(CursorQuerySchema)) query: CursorQuery) {
    return this.adminService.listAuditLogs(query.limit, query.cursor);
  }
}
