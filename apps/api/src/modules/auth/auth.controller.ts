import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { toAuthUser, toUserResponse } from "../users/helpers/user-mapper.helper";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { OptionalAuthGuard } from "../../commons/guards/optional-auth.guard";
import { LoginSchema, RegisterSchema, type LoginInput, type RegisterInput } from "./dto/auth.dto";
import { AuthService } from "./auth.service";
import { AuthCookiesService } from "./services/auth-cookies.service";

@Controller("api/auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authCookies: AuthCookiesService,
  ) {}

  @Post("register")
  @HttpCode(201)
  async register(
    @Body(new ZodValidationPipe(RegisterSchema)) input: RegisterInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, session } = await this.authService.register(input, getClientInfo(req));
    this.authCookies.set(res, session);
    return { user: toUserResponse(toAuthUser(user)) };
  }

  @Post("login")
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(LoginSchema)) input: LoginInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, session } = await this.authService.login(input, getClientInfo(req));
    this.authCookies.set(res, session);
    return { user: toUserResponse(toAuthUser(user)) };
  }

  @Post("refresh")
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    try {
      const { user, rotated } = await this.authService.refresh(
        this.authCookies.read(req.headers).refreshToken,
        getClientInfo(req),
      );
      this.authCookies.set(res, rotated);
      return { user: toUserResponse(user) };
    } catch (error) {
      this.authCookies.clear(res);
      throw error;
    }
  }

  @Post("logout")
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(this.authCookies.read(req.headers), getClientInfo(req));
    this.authCookies.clear(res);
    return { success: true };
  }

  @Post("logout-all")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async logoutAll(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { user } = getAuth(req);
    await this.authService.logoutAll(user.id, getClientInfo(req));
    this.authCookies.clear(res);
    return { success: true };
  }

  @Get("session")
  @UseGuards(OptionalAuthGuard)
  session(@Req() req: Request) {
    return { user: req.user ? toUserResponse(req.user) : null };
  }
}
