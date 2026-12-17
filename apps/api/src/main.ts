import "reflect-metadata";
import { ConfigService } from "@nestjs/config";
import { createApp } from "./app";
import { logger } from "./commons/utils/logger";
import { AiService } from "./modules/ai/ai.service";
import { STORAGE } from "./modules/storage/storage.tokens";
import type { StorageProvider } from "./modules/storage/storage.types";

const bootstrap = async (): Promise<void> => {
  const app = await createApp();
  const config = app.get(ConfigService);
  const aiService = app.get(AiService);
  const storage = app.get<StorageProvider>(STORAGE);
  const port = config.getOrThrow<number>("PORT");

  app.enableShutdownHooks();
  await app.listen(port);
  logger.info(
    { aiStrategies: aiService.activeStrategies, storage: storage.name },
    `API listening on http://localhost:${port}`,
  );
};

void bootstrap().catch((error: unknown) => {
  logger.error({ err: error }, "Failed to start API");
  process.exit(1);
});
