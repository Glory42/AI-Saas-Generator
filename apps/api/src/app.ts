import "reflect-metadata";
import { randomUUID } from "node:crypto";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { AppModule } from "./app.module";
import { errorMiddleware, notFoundHandler } from "./commons/errors/error-response";
import { AppExceptionFilter } from "./commons/filters/app-exception.filter";
import { createApiLimiter, createCredentialLimiter } from "./commons/http/rate-limiters";
import { createRequireTrustedOrigin } from "./commons/http/trusted-origin";
import { logger } from "./commons/utils/logger";
import { isTrustedOrigin, parseTrustedOrigins } from "./config/origins";
import { buildOpenApiDocument } from "./openapi/openapi";
import { OPENAPI_STATE, type OpenApiState } from "./openapi/openapi.state";

export const createApp = async (): Promise<NestExpressApplication> => {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    logger: false,
  });

  const config = app.get(ConfigService);
  app.get<OpenApiState>(OPENAPI_STATE).document = buildOpenApiDocument(app, config);
  const trustedOrigins = parseTrustedOrigins(config.getOrThrow<string>("CORS_ORIGIN"));

  // Render and most PaaS hosts sit behind one proxy hop; req.ip must be the client, not the proxy.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(
    cors({
      // Unknown origins get no CORS headers (the browser blocks them) rather than a 500.
      origin: (origin, callback) => callback(null, !origin || isTrustedOrigin(origin, trustedOrigins)),
      credentials: true,
    }),
  );
  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const incoming = req.headers["x-request-id"];
        const id =
          typeof incoming === "string" && incoming.length > 0 && incoming.length <= 128
            ? incoming
            : randomUUID();
        res.setHeader("x-request-id", id);
        return id;
      },
    }),
  );

  app.use("/api", createApiLimiter(config.getOrThrow<number>("API_RATE_LIMIT")));
  app.use(
    ["/api/auth/login", "/api/auth/register"],
    createCredentialLimiter(config.getOrThrow<number>("CREDENTIAL_RATE_LIMIT")),
  );
  app.use(createRequireTrustedOrigin(trustedOrigins));
  app.use(express.json({ limit: "100kb" }));

  app.useGlobalFilters(new AppExceptionFilter());

  await app.init();
  app.use(notFoundHandler);
  app.use(errorMiddleware);

  return app;
};
