import { Inject, Injectable } from "@nestjs/common";
import { and, count, desc, eq, gte, min } from "drizzle-orm";
import { DATABASE, type Database } from "../../../database/database.service";
import { loginAttempts } from "../auth.entity";

@Injectable()
export class LoginAttemptsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async record(email: string, ipAddress: string | null, succeeded: boolean): Promise<void> {
    await this.db.insert(loginAttempts).values({ email, ipAddress, succeeded });
  }

  recentForEmail(email: string, limit: number) {
    return this.db
      .select({ succeeded: loginAttempts.succeeded, createdAt: loginAttempts.createdAt })
      .from(loginAttempts)
      .where(eq(loginAttempts.email, email))
      .orderBy(desc(loginAttempts.createdAt))
      .limit(limit);
  }

  async failuresForIpSince(ipAddress: string, since: Date): Promise<{ total: number; oldest: Date | null }> {
    const [row] = await this.db
      .select({ total: count(), oldest: min(loginAttempts.createdAt) })
      .from(loginAttempts)
      .where(
        and(
          eq(loginAttempts.ipAddress, ipAddress),
          eq(loginAttempts.succeeded, false),
          gte(loginAttempts.createdAt, since),
        ),
      );

    return { total: row?.total ?? 0, oldest: row?.oldest ?? null };
  }
}
