import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { GenerationFailedError, QuotaExceededError } from "../../commons/errors/app-error";
import type { ClientInfo } from "../../commons/http/request-context";
import { logger } from "../../commons/utils/logger";
import type { AuthUser } from "../../types/auth";
import { AiService } from "../ai/ai.service";
import { AI_INPUT_MAX_DIMENSION } from "../ai/ai.constants";
import { GenerationChainError } from "../ai/ai.types";
import { AuditService } from "../audit/audit.service";
import { AUDIT_ACTIONS } from "../audit/constants/audit-actions.constants";
import type { ImageRow } from "../images/images.entity";
import { ImagesService } from "../images/images.service";
import { STORAGE } from "../storage/storage.tokens";
import type { StorageProvider } from "../storage/storage.types";
import type { TemplateDefinition } from "../templates/constants/templates.constants";
import { TemplatesService } from "../templates/templates.service";
import type { GenerationRow } from "./generations.entity";
import { buildCacheKey } from "./helpers/cache-key.helper";
import { evaluateQuota, windowStart, type QuotaStatus } from "./policies/quota.policy";
import { GenerationsRepository } from "./repositories/generations.repository";

export type GenerationResult = { generation: GenerationRow; cached: boolean };

const RESULT_WEBP_QUALITY = 92;

const prepareModelInput = (original: Buffer): Promise<Buffer> =>
  sharp(original)
    .resize(AI_INPUT_MAX_DIMENSION, AI_INPUT_MAX_DIMENSION, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();

@Injectable()
export class GenerationsService {
  private readonly dailyLimit: number;

  constructor(
    config: ConfigService,
    private readonly aiService: AiService,
    @Inject(STORAGE) private readonly storage: StorageProvider,
    private readonly imagesService: ImagesService,
    private readonly templatesService: TemplatesService,
    private readonly generationsRepository: GenerationsRepository,
    private readonly auditService: AuditService,
  ) {
    this.dailyLimit = config.getOrThrow<number>("GENERATION_DAILY_LIMIT");
  }

  private async render(
    user: AuthUser,
    image: ImageRow,
    template: TemplateDefinition,
    pending: GenerationRow,
  ): Promise<GenerationRow> {
    const original = await this.storage.read(image.storageKey);
    const output = await this.aiService.run(
      {
        image: await prepareModelInput(original),
        mimeType: "image/jpeg",
        prompt: template.systemPrompt,
        templateId: template.id,
        modelTier: template.modelTier,
      },
      (failure) => logger.warn({ generationId: pending.id, ...failure }, "Generation strategy failed"),
    );

    // Re-encoding also proves the provider actually returned an image.
    const result = await sharp(output.buffer).webp({ quality: RESULT_WEBP_QUALITY }).toBuffer();
    const stored = await this.storage.put(
      `generations/${user.id}/${randomUUID()}.webp`,
      result,
      "image/webp",
    );

    return this.generationsRepository.update(pending.id, {
      status: "completed",
      strategy: output.strategy,
      resultUrl: stored.url,
      resultStorageKey: stored.key,
      costUsd: output.costUsd,
      completedAt: new Date(),
    });
  }

  async getQuotaStatus(user: AuthUser, now = new Date()): Promise<QuotaStatus> {
    const usage = await this.generationsRepository.usageSince(user.id, windowStart(now));
    return evaluateQuota({
      role: user.role,
      limit: this.dailyLimit,
      usedInWindow: usage.used,
      oldestInWindow: usage.oldest,
      now,
    });
  }

  async create(user: AuthUser, imageId: string, templateId: string, client: ClientInfo): Promise<GenerationResult> {
    const image = await this.imagesService.getOwned(user.id, imageId);
    const template = this.templatesService.getForGeneration(templateId);

    const quota = await this.getQuotaStatus(user);
    if (!quota.allowed && quota.limit !== null) throw new QuotaExceededError(quota.limit, quota.resetsAt);

    const cacheKey = buildCacheKey({
      contentHash: image.contentHash,
      templateId: template.id,
      promptVersion: template.promptVersion,
      modelTier: template.modelTier,
    });
    const base = { imageId: image.id, userId: user.id, templateId: template.id, modelTier: template.modelTier, cacheKey };

    const hit = await this.generationsRepository.findCompletedByCacheKey(user.id, cacheKey);
    if (hit) {
      // One clock for both stamps; the DB default for createdAt could land after a JS completedAt.
      const now = new Date();
      const generation = await this.generationsRepository.insert({
        ...base,
        status: "completed",
        strategy: "cache",
        cached: true,
        costUsd: 0,
        resultUrl: hit.resultUrl,
        resultStorageKey: hit.resultStorageKey,
        createdAt: now,
        completedAt: now,
      });
      this.audit(user, generation, client);
      return { generation, cached: true };
    }

    const pending = await this.generationsRepository.insert({ ...base, status: "pending" });
    try {
      const generation = await this.render(user, image, template, pending);
      this.audit(user, generation, client);
      return { generation, cached: false };
    } catch (error) {
      await this.markFailed(user, pending, error, client);
      throw new GenerationFailedError();
    }
  }

  private async markFailed(user: AuthUser, pending: GenerationRow, error: unknown, client: ClientInfo) {
    logger.error({ err: error, generationId: pending.id }, "Generation failed");
    // Provider messages can leak internals, so users only see which strategies were tried.
    const errorMessage =
      error instanceof GenerationChainError
        ? `Every strategy failed (${error.failures.map((failure) => failure.strategy).join(", ")})`
        : "Generation failed unexpectedly";

    await this.generationsRepository.update(pending.id, {
      status: "failed",
      errorMessage,
      completedAt: new Date(),
    });
    this.auditService.record({
      actorId: user.id,
      action: AUDIT_ACTIONS.imageGenerationFailed,
      metadata: { generationId: pending.id, imageId: pending.imageId, templateId: pending.templateId },
      ipAddress: client.ipAddress,
    });
  }

  private audit(user: AuthUser, generation: GenerationRow, client: ClientInfo): void {
    this.auditService.record({
      actorId: user.id,
      action: AUDIT_ACTIONS.imageGenerated,
      metadata: {
        generationId: generation.id,
        imageId: generation.imageId,
        templateId: generation.templateId,
        strategy: generation.strategy,
        cached: generation.cached,
        costUsd: Number(generation.costUsd),
      },
      ipAddress: client.ipAddress,
    });
  }
}
