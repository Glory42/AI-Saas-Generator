import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Response } from "express";
import { parseCookie } from "../../../commons/helpers/cookies.helper";
import type { IssuedSession } from "../types/auth.types";

@Injectable()
export class AuthCookiesService {
  private readonly isProduction: boolean;
  private readonly accessCookieName: string;
  private readonly refreshCookieName: string;

  constructor(config: ConfigService) {
    this.isProduction = config.getOrThrow<string>("NODE_ENV") === "production";
    this.accessCookieName = config.getOrThrow<string>("AUTH_ACCESS_COOKIE_NAME");
    this.refreshCookieName = config.getOrThrow<string>("AUTH_REFRESH_COOKIE_NAME");
  }

  // Production serves the web app and API from different hosts, which needs SameSite=None.
  private get baseOptions() {
    return {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? ("none" as const) : ("lax" as const),
      path: "/",
    };
  }

  set(res: Response, session: IssuedSession): void {
    res.cookie(this.accessCookieName, session.accessToken, {
      ...this.baseOptions,
      expires: session.accessTokenExpiresAt,
    });
    res.cookie(this.refreshCookieName, session.refreshToken, {
      ...this.baseOptions,
      expires: session.refreshTokenExpiresAt,
    });
  }

  clear(res: Response): void {
    res.clearCookie(this.accessCookieName, this.baseOptions);
    res.clearCookie(this.refreshCookieName, this.baseOptions);
  }

  read(headers: { cookie?: string }): { accessToken: string | null; refreshToken: string | null } {
    return {
      accessToken: parseCookie(headers.cookie, this.accessCookieName),
      refreshToken: parseCookie(headers.cookie, this.refreshCookieName),
    };
  }
}
