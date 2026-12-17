import { Injectable, type CanActivate, type ExecutionContext } from "@nestjs/common";
import type { Request, Response } from "express";
import { getClientInfo } from "../http/request-context";
import { UnauthorizedError } from "../errors/app-error";
import { AuthCookiesService } from "../../modules/auth/services/auth-cookies.service";
import { SessionService } from "../../modules/auth/services/session.service";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly sessionService: SessionService,
    private readonly authCookies: AuthCookiesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    const resolved = await this.sessionService.authenticate(this.authCookies.read(req.headers), getClientInfo(req));
    if (!resolved) throw new UnauthorizedError();

    if (resolved.rotated) this.authCookies.set(res, resolved.rotated);
    req.user = resolved.user;
    req.session = resolved.session;
    return true;
  }
}
