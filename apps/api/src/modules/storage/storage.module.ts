import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { resolveStorageProvider } from "../../config/env";
import { CloudinaryStorage } from "./cloudinary.storage";
import { FilesController } from "./files.controller";
import { LocalDiskStorage } from "./local-disk.storage";
import type { StorageProvider } from "./storage.types";
import { STORAGE } from "./storage.tokens";

export { STORAGE };

const createStorage = (config: ConfigService): StorageProvider => {
  const cloudName = config.get<string>("CLOUDINARY_CLOUD_NAME");
  const apiKey = config.get<string>("CLOUDINARY_API_KEY");
  const apiSecret = config.get<string>("CLOUDINARY_API_SECRET");
  const resolved = resolveStorageProvider({
    STORAGE_PROVIDER: config.getOrThrow<"auto" | "cloudinary" | "local">("STORAGE_PROVIDER"),
    CLOUDINARY_CLOUD_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: apiSecret,
  });

  if (resolved === "cloudinary" && cloudName && apiKey && apiSecret) {
    return new CloudinaryStorage({ cloudName, apiKey, apiSecret });
  }

  return new LocalDiskStorage(
    config.getOrThrow<string>("LOCAL_STORAGE_DIR"),
    config.getOrThrow<string>("PUBLIC_API_URL"),
  );
};

@Global()
@Module({
  controllers: [FilesController],
  providers: [
    {
      provide: STORAGE,
      inject: [ConfigService],
      useFactory: createStorage,
    },
  ],
  exports: [STORAGE],
})
export class StorageModule {}
