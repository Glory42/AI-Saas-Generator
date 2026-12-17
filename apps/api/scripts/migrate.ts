import { existsSync } from "node:fs";
import { runMigrations } from "../src/database/migrate";

// The Nest app loads .env through ConfigModule; this CLI entry runs outside the app.
if (process.env.NODE_ENV !== "test" && existsSync(".env")) {
  process.loadEnvFile(".env");
}

void runMigrations().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
