import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

export type MigrationOptions = {
  connectionString?: string;
  migrationsFolder?: string;
  log?: boolean;
};

export const runMigrations = async (options: MigrationOptions = {}): Promise<void> => {
  const connectionString = options.connectionString ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to run migrations");
  }

  const migrationsFolder =
    options.migrationsFolder ?? process.env.MIGRATIONS_FOLDER ?? path.resolve(process.cwd(), "drizzle");
  const pool = new Pool({ connectionString });
  const shouldLog = options.log ?? true;

  try {
    await migrate(drizzle(pool), { migrationsFolder });
    if (shouldLog) console.info("Migrations applied.");
  } finally {
    await pool.end();
  }
};

const isEntrypoint = process.argv[1] !== undefined && path.resolve(process.argv[1]) === __filename;

if (isEntrypoint) {
  runMigrations().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
