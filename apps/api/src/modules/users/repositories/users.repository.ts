import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DatabaseError } from "pg";
import { DATABASE, type Database } from "../../../database/database.service";
import { users, type UserInsert, type UserRow } from "../users.entity";

const UNIQUE_VIOLATION = "23505";

// Drizzle wraps driver errors, so look one level down for the pg error code.
export const isUniqueViolation = (error: unknown): boolean => {
  const candidate = error instanceof Error && error.cause instanceof DatabaseError ? error.cause : error;
  return candidate instanceof DatabaseError && candidate.code === UNIQUE_VIOLATION;
};

@Injectable()
export class UsersRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async insert(row: UserInsert): Promise<UserRow> {
    const [created] = await this.db.insert(users).values(row).returning();
    if (!created) throw new Error("Failed to create user");
    return created;
  }

  async findById(id: string): Promise<UserRow | null> {
    const [row] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return row ?? null;
  }

  async findByEmail(email: string): Promise<UserRow | null> {
    const [row] = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return row ?? null;
  }

  async update(
    id: string,
    changes: Partial<Pick<UserInsert, "email" | "username" | "passwordHash" | "role">>,
  ): Promise<UserRow | null> {
    const [row] = await this.db.update(users).set(changes).where(eq(users.id, id)).returning();
    return row ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
    return deleted.length > 0;
  }
}
