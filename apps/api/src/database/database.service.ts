import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { logger } from "../commons/utils/logger";
import * as schema from "./entities";

export const DATABASE = Symbol("DATABASE");

export type Database = NodePgDatabase<typeof schema>;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

const hostOf = (connectionString: string): string | null => {
  try {
    return new URL(connectionString).hostname;
  } catch {
    return null;
  }
};

// Tests truncate tables, so they must never reach the Supabase production database.
const assertSafeTestDatabase = (connectionString: string, nodeEnv: string): void => {
  if (nodeEnv !== "test") return;

  const host = hostOf(connectionString);
  if (!host || !LOCAL_HOSTS.has(host)) {
    throw new Error(
      `Refusing to run with NODE_ENV=test against '${host ?? "an unparseable host"}'. ` +
        "Point DATABASE_URL at the local Docker Postgres (docker compose up -d postgres).",
    );
  }
};

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly pool: Pool;
  readonly db: Database;

  constructor(config: ConfigService) {
    const connectionString = config.getOrThrow<string>("DATABASE_URL");
    assertSafeTestDatabase(connectionString, config.getOrThrow<string>("NODE_ENV"));

    // node-postgres only uses unnamed statements by default, which Supabase's transaction pooler (port 6543) requires.
    this.pool = new Pool({
      connectionString,
      max: config.getOrThrow<number>("DATABASE_POOL_MAX"),
    });
    this.db = drizzle(this.pool, { schema });
  }

  async isReachable(): Promise<boolean> {
    try {
      await this.db.execute(sql`select 1`);
      return true;
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end().catch((error: unknown) => {
      logger.error({ err: error }, "Failed to close database pool");
    });
  }
}
