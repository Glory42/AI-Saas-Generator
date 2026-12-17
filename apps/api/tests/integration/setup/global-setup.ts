import { runMigrations } from "../../../src/database/migrate";

export default async function globalSetup(): Promise<void> {
  const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? "postgres://aisg:aisg@localhost:5433/aisg_test";
  const host = new URL(testDatabaseUrl).hostname;
  if (!["localhost", "127.0.0.1"].includes(host)) {
    throw new Error(`Integration tests only run against a local database, got '${host}'.`);
  }

  await runMigrations({ connectionString: testDatabaseUrl, log: false });
}
