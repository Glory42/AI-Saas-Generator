import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from "@nestjs/swagger";
import { openApiComponentSchemas } from "./openapi.schemas";

export const createOpenApiConfig = (config: ConfigService) =>
  new DocumentBuilder()
    .setTitle("AI SaaS Generator API")
    .setDescription(
      [
        "HTTP API for uploading product photos, rendering them with AI Templates, browsing Generations and administering users.",
        "",
        "All bodies are JSON unless noted. Authentication uses `httpOnly` cookies: a short-lived JWT access token and a rotating refresh token. Browsers must send requests with credentials and a trusted `Origin` on mutations.",
        "",
        "Every non-2xx response has the shape `{ error: { message, code, details? } }`. See the ErrorEnvelope schema and the `docs/api` guide for code semantics.",
      ].join("\n"),
    )
    .setVersion("1.0.0")
    .addServer(config.getOrThrow<string>("PUBLIC_API_URL"))
    .addCookieAuth(config.getOrThrow<string>("AUTH_ACCESS_COOKIE_NAME"), { type: "apiKey", in: "cookie" }, "accessCookie")
    .addCookieAuth(
      config.getOrThrow<string>("AUTH_REFRESH_COOKIE_NAME"),
      { type: "apiKey", in: "cookie" },
      "refreshCookie",
    )
    .addTag("auth", "Registration, login, refresh, logout and session lookup")
    .addTag("users", "Current user profile, password, account deletion and usage stats")
    .addTag("templates", "Available rendering templates (public)")
    .addTag("images", "Image uploads, listing, lookup and deletion")
    .addTag("generations", "Render an image with a template")
    .addTag("admin", "Admin-only stats, user management and audit logs")
    .addTag("health", "Liveness and readiness checks")
    .addTag("system", "API metadata")
    .build();

export const buildOpenApiDocument = (app: INestApplication, config: ConfigService): OpenAPIObject => {
  const document = SwaggerModule.createDocument(app, createOpenApiConfig(config));

  return {
    ...document,
    components: {
      ...document.components,
      schemas: {
        ...(document.components?.schemas ?? {}),
        ...openApiComponentSchemas,
      },
    },
  };
};
