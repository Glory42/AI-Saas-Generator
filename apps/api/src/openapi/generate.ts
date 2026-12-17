import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { OpenAPIObject } from "@nestjs/swagger";
import type { OpenApiState } from "./openapi.state";

// Build the spec from the Nest modules without needing real providers or a database connection.
const configureOfflineEnv = (): void => {
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL ??= "postgres://aisg:aisg@localhost:5433/aisg_test";
  process.env.DATABASE_POOL_MAX ??= "1";
  process.env.JWT_ACCESS_SECRET = "openapi-generation-secret-that-is-long-enough";
  process.env.CORS_ORIGIN ??= "http://localhost:5173";
  process.env.PUBLIC_API_URL ??= "http://localhost:5000";
  process.env.AI_PROVIDER = "local";
  process.env.STORAGE_PROVIDER = "local";
  process.env.LOCAL_STORAGE_DIR ??= path.join(tmpdir(), "aisg-openapi-storage");
  process.env.GENERATION_DAILY_LIMIT ??= "20";
};

const main = async (): Promise<void> => {
  configureOfflineEnv();

  const { createApp } = await import("../app");
  const { OPENAPI_STATE } = await import("./openapi.state");
  const app = await createApp();

  try {
    const state = app.get<OpenApiState>(OPENAPI_STATE);
    if (!state.document) throw new Error("OpenAPI document was not built");

    const outputPath = path.resolve(process.cwd(), process.argv[2] ?? "../docs/public/openapi.json");
    const document: OpenAPIObject = state.document;
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
    console.info(`OpenAPI spec written to ${outputPath}`);
  } finally {
    await app.close();
  }
};

void main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
