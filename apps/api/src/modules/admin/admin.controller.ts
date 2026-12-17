import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Query, Req, UseGuards } from "@nestjs/common";
import { ApiBody, ApiCookieAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { AdminGuard } from "../../commons/guards/admin.guard";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { CursorQuerySchema, IdParamsSchema, type CursorQuery } from "../../commons/validation/common.schemas";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef, zodToOpenApiRequestSchema } from "../../openapi/openapi.schemas";
import type { Role } from "../../types/auth";
import { toUserResponse } from "../users/helpers/user-mapper.helper";
import { AdminService } from "./admin.service";
import { AdminUsersQuerySchema, UpdateRoleSchema, type AdminUsersQuery } from "./dto/admin.dto";

@ApiTags("admin")
@ApiCookieAuth("accessCookie")
@Controller("api/admin")
@UseGuards(AuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("stats")
  @ApiOperation({ summary: "System stats", description: "Users, images, generations, cache hits, failures and estimated spend." })
  @ApiResponse({ status: 200, description: "System stats", schema: schemaRef("AdminStatsEnvelope") })
  @ApiErrorResponses(401, 403)
  async stats() {
    return { stats: await this.adminService.getStats() };
  }

  @Get("users")
  @ApiOperation({ summary: "List users", description: "Page-based listing with case-insensitive email/username search." })
  @ApiQuery({ name: "page", required: false, schema: { type: "integer", minimum: 1, default: 1 } })
  @ApiQuery({ name: "pageSize", required: false, schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } })
  @ApiQuery({ name: "search", required: false, schema: { type: "string", maxLength: 100 } })
  @ApiResponse({ status: 200, description: "User page", schema: schemaRef("AdminUserListEnvelope") })
  @ApiErrorResponses(400, 401, 403)
  async listUsers(@Query(new ZodValidationPipe(AdminUsersQuerySchema)) query: AdminUsersQuery) {
    return this.adminService.listUsers(query);
  }

  @Patch("users/:id/role")
  @ApiOperation({ summary: "Change a user's role", description: "Admins cannot change their own role." })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @ApiBody({ schema: zodToOpenApiRequestSchema(UpdateRoleSchema) })
  @ApiResponse({ status: 200, description: "Role changed", schema: schemaRef("UserEnvelope") })
  @ApiErrorResponses(400, 401, 403, 404)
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
  @ApiOperation({ summary: "Delete a user", description: "Admins cannot delete themselves; cascades images, generations and files." })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @ApiResponse({ status: 204, description: "User deleted" })
  @ApiErrorResponses(400, 401, 403, 404)
  async deleteUser(@Req() req: Request, @Param(new ZodValidationPipe(IdParamsSchema)) params: { id: string }): Promise<void> {
    const { user } = getAuth(req);
    await this.adminService.deleteUser(user, params.id, getClientInfo(req));
  }

  @Get("audit-logs")
  @ApiOperation({ summary: "List audit logs", description: "Newest first, keyset paginated. Audit writes are fire-and-forget." })
  @ApiQuery({ name: "limit", required: false, schema: { type: "integer", minimum: 1, maximum: 50, default: 20 } })
  @ApiQuery({ name: "cursor", required: false, schema: { type: "string" } })
  @ApiResponse({ status: 200, description: "Audit log page", schema: schemaRef("AuditLogListEnvelope") })
  @ApiErrorResponses(400, 401, 403)
  async auditLogs(@Query(new ZodValidationPipe(CursorQuerySchema)) query: CursorQuery) {
    return this.adminService.listAuditLogs(query.limit, query.cursor);
  }
}
