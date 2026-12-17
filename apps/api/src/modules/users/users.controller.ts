import { Body, Controller, Delete, Get, HttpCode, Patch, Post, Req, Res, UseGuards } from "@nestjs/common";
import { ApiBody, ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef, zodToOpenApiRequestSchema } from "../../openapi/openapi.schemas";
import { AuthCookiesService } from "../auth/services/auth-cookies.service";
import {
  ChangePasswordSchema,
  DeleteAccountSchema,
  UpdateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from "./dto/users.dto";
import { toUserResponse } from "./helpers/user-mapper.helper";
import { UsersService } from "./users.service";

@ApiTags("users")
@ApiCookieAuth("accessCookie")
@Controller("api/users")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authCookies: AuthCookiesService,
  ) {}

  @Patch("me")
  @ApiOperation({ summary: "Update profile", description: "Changes username and/or email. Unknown keys (including role) are rejected." })
  @ApiBody({ schema: zodToOpenApiRequestSchema(UpdateProfileSchema) })
  @ApiResponse({ status: 200, description: "Profile updated", schema: schemaRef("UserEnvelope") })
  @ApiErrorResponses(400, 401, 403, 409)
  async updateMe(
    @Req() req: Request,
    @Body(new ZodValidationPipe(UpdateProfileSchema)) input: UpdateProfileInput,
  ) {
    const { user } = getAuth(req);
    const updated = await this.usersService.updateProfile(user, input, getClientInfo(req));
    return { user: toUserResponse(updated) };
  }

  @Post("me/password")
  @HttpCode(200)
  @ApiOperation({ summary: "Change password", description: "Revokes other sessions but keeps the current one." })
  @ApiBody({ schema: zodToOpenApiRequestSchema(ChangePasswordSchema) })
  @ApiResponse({ status: 200, description: "Password changed", schema: schemaRef("SuccessEnvelope") })
  @ApiErrorResponses(400, 401, 403)
  async changePassword(
    @Req() req: Request,
    @Body(new ZodValidationPipe(ChangePasswordSchema)) input: ChangePasswordInput,
  ) {
    const { user, session } = getAuth(req);
    await this.usersService.changePassword(user, session.id, input, getClientInfo(req));
    return { success: true };
  }

  @Delete("me")
  @HttpCode(204)
  @ApiOperation({ summary: "Delete account", description: "Deletes the account, images, generations and stored files." })
  @ApiBody({ schema: zodToOpenApiRequestSchema(DeleteAccountSchema) })
  @ApiResponse({ status: 204, description: "Account deleted" })
  @ApiErrorResponses(400, 401, 403)
  async deleteMe(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body(new ZodValidationPipe(DeleteAccountSchema)) input: { currentPassword: string },
  ): Promise<void> {
    const { user } = getAuth(req);
    await this.usersService.deleteAccount(user, input.currentPassword, getClientInfo(req));
    this.authCookies.clear(res);
  }

  @Get("me/stats")
  @ApiOperation({ summary: "Usage stats", description: "Current user totals, tier breakdown, favorite template and quota." })
  @ApiResponse({ status: 200, description: "Usage stats", schema: schemaRef("UsageStatsEnvelope") })
  @ApiErrorResponses(401, 403)
  async stats(@Req() req: Request) {
    const { user } = getAuth(req);
    return { stats: await this.usersService.getStats(user) };
  }
}
