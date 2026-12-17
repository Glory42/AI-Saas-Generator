import { Injectable, type CanActivate, type ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error";

// Must run after AuthGuard, which loads the role from the database.
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (!req.user) throw new UnauthorizedError();
    if (req.user.role !== "admin") throw new ForbiddenError("Admin privileges required");
    return true;
  }
}
