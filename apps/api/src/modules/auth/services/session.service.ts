import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { ClientInfo } from "../../../commons/http/request-context";
import type { AuthUser } from "../../../types/auth";
import { toAuthUser } from "../../users/helpers/user-mapper.helper";
import { UsersRepository } from "../../users/repositories/users.repository";
import { SessionsRepository } from "../repositories/sessions.repository";
import type { IssuedSession, ResolvedAuth } from "../types/auth.types";
import { TokenService } from "./token.service";

// How long a just-rotated refresh token still authenticates requests that were already in flight.
const ROTATION_GRACE_MS = 20_000;

@Injectable()
export class SessionService {
  private readonly refreshTtlSeconds: number;

  constructor(
    private readonly sessionsRepository: SessionsRepository,
    private readonly usersRepository: UsersRepository,
    private readonly tokenService: TokenService,
    config: ConfigService,
  ) {
    this.refreshTtlSeconds = config.getOrThrow<number>("REFRESH_TOKEN_TTL_SECONDS");
  }

  private refreshExpiry(): Date {
    return new Date(Date.now() + this.refreshTtlSeconds * 1000);
  }

  private async issueAccess(
    user: AuthUser,
    sessionId: string,
    refreshToken: string,
    refreshTokenExpiresAt: Date,
  ): Promise<IssuedSession> {
    const access = await this.tokenService.signAccessToken({ userId: user.id, sessionId, role: user.role });

    return {
      sessionId,
      accessToken: access.token,
      accessTokenExpiresAt: access.expiresAt,
      refreshToken,
      refreshTokenExpiresAt,
    };
  }

  async create(user: AuthUser, client: ClientInfo): Promise<IssuedSession> {
    const refreshToken = this.tokenService.generateRefreshToken();
    const expiresAt = this.refreshExpiry();
    const session = await this.sessionsRepository.insert({
      userId: user.id,
      refreshTokenHash: this.tokenService.hashRefreshToken(refreshToken),
      expiresAt,
      ipAddress: client.ipAddress,
      userAgent: client.userAgent,
    });

    return this.issueAccess(user, session.id, refreshToken, expiresAt);
  }

  async resolveAccessToken(accessToken: string): Promise<ResolvedAuth | null> {
    const claims = await this.tokenService.verifyAccessToken(accessToken);
    if (!claims) return null;

    const context = await this.sessionsRepository.findActiveWithUser(claims.sessionId);
    if (!context || context.user.id !== claims.userId) return null;

    // Role comes from the database, not the token, so demotions apply immediately.
    return { user: toAuthUser(context.user), session: { id: context.sessionId } };
  }

  async rotate(refreshToken: string, client: ClientInfo): Promise<(ResolvedAuth & { rotated: IssuedSession }) | null> {
    const nextRefreshToken = this.tokenService.generateRefreshToken();
    const expiresAt = this.refreshExpiry();
    const session = await this.sessionsRepository.rotate(this.tokenService.hashRefreshToken(refreshToken), {
      refreshTokenHash: this.tokenService.hashRefreshToken(nextRefreshToken),
      expiresAt,
      ipAddress: client.ipAddress,
      userAgent: client.userAgent,
    });
    if (!session) return null;

    const userRow = await this.usersRepository.findById(session.userId);
    if (!userRow) return null;

    const user = toAuthUser(userRow);
    const rotated = await this.issueAccess(user, session.id, nextRefreshToken, expiresAt);
    return { user, session: { id: session.id }, rotated };
  }

  async authenticate(
    tokens: { accessToken: string | null; refreshToken: string | null },
    client: ClientInfo,
  ): Promise<ResolvedAuth | null> {
    if (tokens.accessToken) {
      const resolved = await this.resolveAccessToken(tokens.accessToken);
      if (resolved) return resolved;
    }

    // Expired or missing access token: refresh transparently so idle tabs stay signed in.
    if (!tokens.refreshToken) return null;
    return (
      (await this.rotate(tokens.refreshToken, client)) ?? this.resolveRecentlyRotated(tokens.refreshToken)
    );
  }

  // The request that won the rotation already set the new cookies; the others just need to pass.
  private async resolveRecentlyRotated(refreshToken: string): Promise<ResolvedAuth | null> {
    const context = await this.sessionsRepository.findRecentlyRotatedWithUser(
      this.tokenService.hashRefreshToken(refreshToken),
      new Date(Date.now() - ROTATION_GRACE_MS),
    );
    return context ? { user: toAuthUser(context.user), session: { id: context.sessionId } } : null;
  }

  revokeByRefreshToken(refreshToken: string): Promise<string | null> {
    return this.sessionsRepository.revokeByRefreshHash(this.tokenService.hashRefreshToken(refreshToken));
  }

  revoke(sessionId: string): Promise<void> {
    return this.sessionsRepository.revokeById(sessionId);
  }

  revokeAll(userId: string, exceptSessionId?: string): Promise<void> {
    return this.sessionsRepository.revokeAllForUser(userId, exceptSessionId);
  }
}
