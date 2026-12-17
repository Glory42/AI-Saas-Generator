import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { validateEnv } from "./config/env";
import { DatabaseModule } from "./database/database.module";
import { AdminModule } from "./modules/admin/admin.module";
import { AiModule } from "./modules/ai/ai.module";
import { AuditModule } from "./modules/audit/audit.module";
import { AuthModule } from "./modules/auth/auth.module";
import { GenerationsModule } from "./modules/generations/generations.module";
import { HealthModule } from "./modules/health/health.module";
import { ImagesModule } from "./modules/images/images.module";
import { OpenApiModule } from "./openapi/openapi.module";
import { StorageModule } from "./modules/storage/storage.module";
import { TemplatesModule } from "./modules/templates/templates.module";
import { UsersModule } from "./modules/users/users.module";

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      ignoreEnvFile: process.env.NODE_ENV === "test",
      validate: (config) => validateEnv(config),
    }),
    DatabaseModule,
    StorageModule,
    AiModule,
    AuditModule,
    TemplatesModule,
    AuthModule,
    UsersModule,
    ImagesModule,
    GenerationsModule,
    AdminModule,
    HealthModule,
    OpenApiModule,
  ],
})
export class AppModule {}
