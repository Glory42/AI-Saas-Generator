import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../../../src/database/entities";
import { users } from "../../../src/modules/users/users.entity";

const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? "postgres://aisg:aisg@localhost:5433/aisg_test";
const pool = new Pool({ connectionString: testDatabaseUrl });
export const db = drizzle(pool, { schema });

export const closeTestDatabase = async (): Promise<void> => {
  await pool.end();
};

export const resetDatabase = async (): Promise<void> => {
  await db.execute(
    sql`TRUNCATE TABLE generations, images, audit_logs, login_attempts, sessions, users RESTART IDENTITY CASCADE`,
  );
};

// There is deliberately no API for self-promotion, so tests promote directly in the database.
export const promoteToAdmin = async (userId: string): Promise<void> => {
  await db.update(users).set({ role: "admin" }).where(eq(users.id, userId));
};
