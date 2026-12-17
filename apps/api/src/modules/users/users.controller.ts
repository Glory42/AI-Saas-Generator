import { Body, Controller, Delete, Get, HttpCode, Patch, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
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

@Controller("api/users")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authCookies: AuthCookiesService,
  ) {}

  @Patch("me")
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
  async stats(@Req() req: Request) {
    const { user } = getAuth(req);
    return { stats: await this.usersService.getStats(user) };
  }
}
