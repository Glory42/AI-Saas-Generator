import { Injectable } from "@nestjs/common";
import {
  AccountLockedError,
  ConflictError,
  InvalidCredentialsError,
  UnauthorizedError,
} from "../../commons/errors/app-error";
import type { ClientInfo } from "../../commons/http/request-context";
import { toAuthUser } from "../users/helpers/user-mapper.helper";
import { isUniqueViolation, UsersRepository } from "../users/repositories/users.repository";
import type { UserRow } from "../users/users.entity";
import { AuditService } from "../audit/audit.service";
import { AUDIT_ACTIONS } from "../audit/constants/audit-actions.constants";
import type { LoginInput, RegisterInput } from "./dto/auth.dto";
import { evaluateLockout, LOCKOUT_RULES } from "./policies/lockout.policy";
import { LoginAttemptsRepository } from "./repositories/login-attempts.repository";
import { PasswordService } from "./services/password.service";
import { SessionService } from "./services/session.service";
import type { IssuedSession, ResolvedAuth } from "./types/auth.types";

type AuthResult = { user: UserRow; session: IssuedSession };

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly loginAttemptsRepository: LoginAttemptsRepository,
    private readonly passwordService: PasswordService,
    private readonly sessionService: SessionService,
    private readonly auditService: AuditService,
  ) {}

  private async assertNotLockedOut(email: string, client: ClientInfo): Promise<void> {
    const now = new Date();
    const [recentEmailAttempts, ipFailures] = await Promise.all([
      this.loginAttemptsRepository.recentForEmail(email, LOCKOUT_RULES.emailMaxConsecutiveFailures),
      client.ipAddress
        ? this.loginAttemptsRepository.failuresForIpSince(
            client.ipAddress,
            new Date(now.getTime() - LOCKOUT_RULES.ipWindowMs),
          )
        : Promise.resolve({ total: 0, oldest: null }),
    ]);

    const decision = evaluateLockout({
      recentEmailAttempts,
      ipFailuresInWindow: ipFailures.total,
      oldestIpFailureAt: ipFailures.oldest,
      now,
    });
    if (!decision.locked) return;

    this.auditService.record({
      actorId: null,
      action: AUDIT_ACTIONS.loginBlocked,
      metadata: { email, scope: decision.scope },
      ipAddress: client.ipAddress,
    });
    const message =
      decision.scope === "email"
        ? "Too many failed login attempts for this account. Try again later."
        : "Too many failed login attempts from this network. Try again later.";
    throw new AccountLockedError(message, decision.retryAfterSeconds);
  }

  private async findUserWithPassword(email: string, password: string): Promise<UserRow | null> {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) {
      await this.passwordService.burnVerifyTime(password);
      return null;
    }

    return (await this.passwordService.verify(password, user.passwordHash)) ? user : null;
  }

  async register(input: RegisterInput, client: ClientInfo): Promise<AuthResult> {
    const passwordHash = await this.passwordService.hash(input.password);

    let user: UserRow;
    try {
      user = await this.usersRepository.insert({ email: input.email, username: input.username, passwordHash });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictError("An account with this email already exists");
      throw error;
    }

    const session = await this.sessionService.create(toAuthUser(user), client);
    this.auditService.record({ actorId: user.id, action: AUDIT_ACTIONS.register, ipAddress: client.ipAddress });

    return { user, session };
  }

  async login(input: LoginInput, client: ClientInfo): Promise<AuthResult> {
    await this.assertNotLockedOut(input.email, client);

    const user = await this.findUserWithPassword(input.email, input.password);
    await this.loginAttemptsRepository.record(input.email, client.ipAddress, user !== null);

    if (!user) {
      this.auditService.record({
        actorId: null,
        action: AUDIT_ACTIONS.loginFailed,
        metadata: { email: input.email },
        ipAddress: client.ipAddress,
      });
      throw new InvalidCredentialsError();
    }

    const session = await this.sessionService.create(toAuthUser(user), client);
    this.auditService.record({ actorId: user.id, action: AUDIT_ACTIONS.login, ipAddress: client.ipAddress });

    return { user, session };
  }

  async refresh(
    refreshToken: string | null,
    client: ClientInfo,
  ): Promise<ResolvedAuth & { rotated: IssuedSession }> {
    const resolved = refreshToken ? await this.sessionService.rotate(refreshToken, client) : null;
    if (!resolved) throw new UnauthorizedError("Session expired, please sign in again");
    return resolved;
  }

  async logout(tokens: { accessToken: string | null; refreshToken: string | null }, client: ClientInfo) {
    let userId: string | null = null;

    if (tokens.refreshToken) {
      userId = await this.sessionService.revokeByRefreshToken(tokens.refreshToken);
    } else if (tokens.accessToken) {
      const resolved = await this.sessionService.resolveAccessToken(tokens.accessToken);
      if (resolved) {
        await this.sessionService.revoke(resolved.session.id);
        userId = resolved.user.id;
      }
    }

    if (userId) {
      this.auditService.record({ actorId: userId, action: AUDIT_ACTIONS.logout, ipAddress: client.ipAddress });
    }
  }

  async logoutAll(userId: string, client: ClientInfo): Promise<void> {
    await this.sessionService.revokeAll(userId);
    this.auditService.record({ actorId: userId, action: AUDIT_ACTIONS.logoutAll, ipAddress: client.ipAddress });
  }
}
