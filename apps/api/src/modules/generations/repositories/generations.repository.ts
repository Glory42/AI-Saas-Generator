import { Inject, Injectable } from "@nestjs/common";
import { and, count, desc, eq, gte, min, ne } from "drizzle-orm";
import { DATABASE, type Database } from "../../../database/database.service";
import { generations, type GenerationInsert, type GenerationRow } from "../generations.entity";

type GenerationUpdate = Partial<
  Pick<
    GenerationInsert,
    "status" | "strategy" | "resultUrl" | "resultStorageKey" | "costUsd" | "errorMessage" | "completedAt"
  >
>;

@Injectable()
export class GenerationsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async insert(row: GenerationInsert): Promise<GenerationRow> {
    const [created] = await this.db.insert(generations).values(row).returning();
    if (!created) throw new Error("Failed to create generation");
    return created;
  }

  async update(id: string, changes: GenerationUpdate): Promise<GenerationRow> {
    const [row] = await this.db.update(generations).set(changes).where(eq(generations.id, id)).returning();
    if (!row) throw new Error(`Generation ${id} disappeared while updating`);
    return row;
  }

  async findCompletedByCacheKey(userId: string, cacheKey: string): Promise<GenerationRow | null> {
    const [row] = await this.db
      .select()
      .from(generations)
      .where(
        and(
          eq(generations.userId, userId),
          eq(generations.cacheKey, cacheKey),
          eq(generations.status, "completed"),
        ),
      )
      .orderBy(desc(generations.createdAt))
      .limit(1);

    return row ?? null;
  }

  // Failed attempts don't use up the quota; completed ones and cache hits do.
  async usageSince(userId: string, since: Date): Promise<{ used: number; oldest: Date | null }> {
    const [row] = await this.db
      .select({ used: count(), oldest: min(generations.createdAt) })
      .from(generations)
      .where(
        and(eq(generations.userId, userId), gte(generations.createdAt, since), ne(generations.status, "failed")),
      );

    return { used: row?.used ?? 0, oldest: row?.oldest ?? null };
  }

  async resultKeysForImage(imageId: string): Promise<string[]> {
    const rows = await this.db
      .selectDistinct({ key: generations.resultStorageKey })
      .from(generations)
      .where(eq(generations.imageId, imageId));

    return rows.flatMap((row) => (row.key ? [row.key] : []));
  }

  async resultKeysForUser(userId: string): Promise<string[]> {
    const rows = await this.db
      .selectDistinct({ key: generations.resultStorageKey })
      .from(generations)
      .where(eq(generations.userId, userId));

    return rows.flatMap((row) => (row.key ? [row.key] : []));
  }

  async countByResultKey(key: string): Promise<number> {
    const [row] = await this.db
      .select({ total: count() })
      .from(generations)
      .where(eq(generations.resultStorageKey, key));
    return row?.total ?? 0;
  }
}
