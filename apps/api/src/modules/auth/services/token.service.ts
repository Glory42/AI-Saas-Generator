import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "../../../types/auth";

const ISSUER = "ai-saas-generator";
const AUDIENCE = "ai-saas-generator-web";

export type AccessTokenClaims = { userId: string; sessionId: string; role: Role };

@Injectable()
export class TokenService {
  private readonly secret: Uint8Array;
  private readonly accessTtlSeconds: number;

  constructor(config: ConfigService) {
    this.secret = new TextEncoder().encode(config.getOrThrow<string>("JWT_ACCESS_SECRET"));
    this.accessTtlSeconds = config.getOrThrow<number>("JWT_ACCESS_TTL_SECONDS");
  }

  async signAccessToken(claims: AccessTokenClaims): Promise<{ token: string; expiresAt: Date }> {
    const expiresAt = new Date(Date.now() + this.accessTtlSeconds * 1000);
    const token = await new SignJWT({ sid: claims.sessionId, role: claims.role })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(claims.userId)
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
      .sign(this.secret);

    return { token, expiresAt };
  }

  async verifyAccessToken(token: string): Promise<{ userId: string; sessionId: string } | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret, {
        issuer: ISSUER,
        audience: AUDIENCE,
        algorithms: ["HS256"],
      });
      if (typeof payload.sub !== "string" || typeof payload.sid !== "string") return null;

      return { userId: payload.sub, sessionId: payload.sid };
    } catch {
      return null;
    }
  }

  generateRefreshToken(): string {
    return randomBytes(32).toString("base64url");
  }

  hashRefreshToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
