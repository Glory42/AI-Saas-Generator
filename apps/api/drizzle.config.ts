import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/database/entities.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://aisg:aisg@localhost:5433/aisg",
  },
});
