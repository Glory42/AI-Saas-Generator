import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from "@nestjs/common";
import { ApiBody, ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { OptionalAuthGuard } from "../../commons/guards/optional-auth.guard";
import { getAuth, getClientInfo } from "../../commons/http/request-context";
import { ZodValidationPipe } from "../../commons/pipes/zod-validation.pipe";
import { ApiErrorResponses } from "../../openapi/openapi.decorators";
import { schemaRef, zodToOpenApiRequestSchema } from "../../openapi/openapi.schemas";
import { toAuthUser, toUserResponse } from "../users/helpers/user-mapper.helper";
import { AuthService } from "./auth.service";
import { LoginSchema, RegisterSchema, type LoginInput, type RegisterInput } from "./dto/auth.dto";
import { AuthCookiesService } from "./services/auth-cookies.service";

@ApiTags("auth")
@Controller("api/auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authCookies: AuthCookiesService,
  ) {}

  @Post("register")
  @HttpCode(201)
  @ApiOperation({
    summary: "Register a user",
    description: "Creates the account and signs the user in by setting access and refresh cookies.",
  })
  @ApiBody({ schema: zodToOpenApiRequestSchema(RegisterSchema) })
  @ApiResponse({ status: 201, description: "Registered and signed in", schema: schemaRef("UserEnvelope") })
  @ApiErrorResponses(400, 403, 409, 429)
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
  @ApiOperation({ summary: "Sign in", description: "Returns the same error for an unknown email and a wrong password." })
  @ApiBody({ schema: zodToOpenApiRequestSchema(LoginSchema) })
  @ApiResponse({ status: 200, description: "Signed in", schema: schemaRef("UserEnvelope") })
  @ApiErrorResponses(400, 401, 403, 429)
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
  @ApiCookieAuth("refreshCookie")
  @ApiOperation({
    summary: "Rotate the refresh token",
    description: "Exchanges the refresh cookie for a new token and access cookie. The old refresh token stops working.",
  })
  @ApiResponse({ status: 200, description: "Tokens rotated", schema: schemaRef("UserEnvelope") })
  @ApiErrorResponses(401, 403, 429)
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
  @ApiOperation({ summary: "Sign out", description: "Revokes the current session and clears the auth cookies." })
  @ApiResponse({ status: 200, description: "Signed out", schema: schemaRef("SuccessEnvelope") })
  @ApiErrorResponses(403)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(this.authCookies.read(req.headers), getClientInfo(req));
    this.authCookies.clear(res);
    return { success: true };
  }

  @Post("logout-all")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  @ApiCookieAuth("accessCookie")
  @ApiOperation({ summary: "Sign out everywhere", description: "Revokes every session belonging to the current user." })
  @ApiResponse({ status: 200, description: "All sessions revoked", schema: schemaRef("SuccessEnvelope") })
  @ApiErrorResponses(401, 403)
  async logoutAll(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { user } = getAuth(req);
    await this.authService.logoutAll(user.id, getClientInfo(req));
    this.authCookies.clear(res);
    return { success: true };
  }

  @Get("session")
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: "Current session", description: "Returns the signed-in user or null; never fails with 401." })
  @ApiResponse({ status: 200, description: "Current session", schema: schemaRef("SessionEnvelope") })
  session(@Req() req: Request) {
    return { user: req.user ? toUserResponse(req.user) : null };
  }
}
