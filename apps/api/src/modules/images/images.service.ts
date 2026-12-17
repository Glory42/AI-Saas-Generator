import { Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { NotFoundError } from "../../commons/errors/app-error";
import { decodeCursor, toPage, type Page } from "../../commons/helpers/cursor.helper";
import type { ClientInfo } from "../../commons/http/request-context";
import { logger } from "../../commons/utils/logger";
import { AuditService } from "../audit/audit.service";
import { AUDIT_ACTIONS } from "../audit/constants/audit-actions.constants";
import type { GenerationRow } from "../generations/generations.entity";
import { GenerationsRepository } from "../generations/repositories/generations.repository";
import { STORAGE } from "../storage/storage.tokens";
import type { StorageProvider } from "../storage/storage.types";
import { normalizeUpload } from "./helpers/normalize-upload.helper";
import type { ImageRow } from "./images.entity";
import { ImagesRepository } from "./repositories/images.repository";
import type { ImageWithGenerationRows } from "./types/images.types";

const attachGenerations = (imageRows: ImageRow[], generationRows: GenerationRow[]): ImageWithGenerationRows[] => {
  const byImage = new Map<string, GenerationRow[]>();
  for (const generation of generationRows) {
    const list = byImage.get(generation.imageId) ?? [];
    list.push(generation);
    byImage.set(generation.imageId, list);
  }

  return imageRows.map((image) => ({ ...image, generations: byImage.get(image.id) ?? [] }));
};

@Injectable()
export class ImagesService {
  constructor(
    @Inject(STORAGE) private readonly storage: StorageProvider,
    private readonly imagesRepository: ImagesRepository,
    private readonly generationsRepository: GenerationsRepository,
    private readonly auditService: AuditService,
  ) {}

  async upload(userId: string, file: Buffer, client: ClientInfo): Promise<ImageRow> {
    const normalized = await normalizeUpload(file);
    const stored = await this.storage.put(
      `uploads/${userId}/${randomUUID()}.webp`,
      normalized.buffer,
      normalized.mimeType,
    );

    const image = await this.imagesRepository.insert({
      userId,
      storageKey: stored.key,
      originalUrl: stored.url,
      mimeType: normalized.mimeType,
      width: normalized.width,
      height: normalized.height,
      sizeBytes: normalized.sizeBytes,
      contentHash: normalized.contentHash,
    });

    this.auditService.record({
      actorId: userId,
      action: AUDIT_ACTIONS.imageUploaded,
      metadata: { imageId: image.id, sizeBytes: image.sizeBytes },
      ipAddress: client.ipAddress,
    });
    return image;
  }

  async getOwned(userId: string, imageId: string): Promise<ImageRow> {
    const image = await this.imagesRepository.findOwned(userId, imageId);
    if (!image) throw new NotFoundError("Image not found");
    return image;
  }

  async getOwnedWithGenerations(userId: string, imageId: string): Promise<ImageWithGenerationRows> {
    const image = await this.getOwned(userId, imageId);
    const generationRows = await this.imagesRepository.generationsFor([image.id]);
    return { ...image, generations: generationRows };
  }

  async listPage(userId: string, limit: number, cursor: string | undefined): Promise<Page<ImageWithGenerationRows>> {
    const rows = await this.imagesRepository.listPage(userId, limit, decodeCursor(cursor));
    const page = toPage(rows, limit, (row) => row);
    const generationRows = await this.imagesRepository.generationsFor(page.items.map((image) => image.id));

    return { items: attachGenerations(page.items, generationRows), nextCursor: page.nextCursor };
  }

  async delete(userId: string, imageId: string, client: ClientInfo): Promise<void> {
    const image = await this.getOwned(userId, imageId);
    const resultKeys = await this.generationsRepository.resultKeysForImage(image.id);

    await this.imagesRepository.delete(image.id);

    // Cache hits on other images may still point at these results (ADR 0003).
    const counts = await Promise.all(resultKeys.map((key) => this.generationsRepository.countByResultKey(key)));
    const orphanedKeys = resultKeys.filter((_key, index) => counts[index] === 0);
    await this.deleteFiles([image.storageKey, ...orphanedKeys]);

    this.auditService.record({
      actorId: userId,
      action: AUDIT_ACTIONS.imageDeleted,
      metadata: { imageId: image.id },
      ipAddress: client.ipAddress,
    });
  }

  // Collect before deleting the user: the rows that know the keys cascade away with it.
  async collectUserFiles(userId: string): Promise<string[]> {
    const [uploadKeys, resultKeys] = await Promise.all([
      this.imagesRepository.storageKeysForUser(userId),
      this.generationsRepository.resultKeysForUser(userId),
    ]);
    return [...uploadKeys, ...resultKeys];
  }

  // Best effort: a leftover file is cheaper than failing a delete the user already confirmed.
  async deleteFiles(keys: string[]): Promise<void> {
    const results = await Promise.allSettled(keys.map((key) => this.storage.delete(key)));
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        logger.warn({ err: result.reason, key: keys[index] }, "Failed to delete stored file");
      }
    });
  }
}
