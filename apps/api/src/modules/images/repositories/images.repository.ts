import { Inject, Injectable } from "@nestjs/common";
import { and, desc, eq, inArray, lt, or } from "drizzle-orm";
import type { Cursor } from "../../../commons/helpers/cursor.helper";
import { DATABASE, type Database } from "../../../database/database.service";
import { generations, type GenerationRow } from "../../generations/generations.entity";
import { images, type ImageInsert, type ImageRow } from "../images.entity";

@Injectable()
export class ImagesRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async insert(row: ImageInsert): Promise<ImageRow> {
    const [created] = await this.db.insert(images).values(row).returning();
    if (!created) throw new Error("Failed to create image");
    return created;
  }

  async findOwned(userId: string, imageId: string): Promise<ImageRow | null> {
    const [row] = await this.db
      .select()
      .from(images)
      .where(and(eq(images.id, imageId), eq(images.userId, userId)))
      .limit(1);

    return row ?? null;
  }

  // Fetches limit + 1 rows so the caller can tell whether another page exists.
  listPage(userId: string, limit: number, cursor: Cursor | null): Promise<ImageRow[]> {
    return this.db
      .select()
      .from(images)
      .where(
        and(
          eq(images.userId, userId),
          cursor
            ? or(
                lt(images.createdAt, cursor.createdAt),
                and(eq(images.createdAt, cursor.createdAt), lt(images.id, cursor.id)),
              )
            : undefined,
        ),
      )
      .orderBy(desc(images.createdAt), desc(images.id))
      .limit(limit + 1);
  }

  // One query for every image on the page, newest generation first.
  async generationsFor(imageIds: string[]): Promise<GenerationRow[]> {
    if (imageIds.length === 0) return [];

    return this.db
      .select()
      .from(generations)
      .where(inArray(generations.imageId, imageIds))
      .orderBy(desc(generations.createdAt), desc(generations.id));
  }

  async delete(imageId: string): Promise<void> {
    await this.db.delete(images).where(eq(images.id, imageId));
  }

  async storageKeysForUser(userId: string): Promise<string[]> {
    const rows = await this.db
      .select({ key: images.storageKey })
      .from(images)
      .where(eq(images.userId, userId));
    return rows.map((row) => row.key);
  }
}
