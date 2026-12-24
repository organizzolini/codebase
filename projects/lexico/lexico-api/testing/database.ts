import { DataSource } from "typeorm";
import { vi } from "vitest";

import {
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
} from "@codebase/lexico-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { environmentSchema } from "../src/lexico-api.constants";

import type {
  DatabaseTestingModule,
  DatabaseTestingModuleOptions,
} from "@codebase/persistence/testing";

/** Starting Postgres and running every migration takes longer than a test. */
export const DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** Copies the dictionary's tables now, as the minute's cron job would. */
export async function ingestAnalytical({
  container,
  dataSource,
}: DatabaseTestingModule): Promise<void> {
  const admin = await new DataSource({
    type: "postgres",
    ...container.admin,
  }).initialize();
  const job = "ingest_analytical_data/lexico_testing/lexico";

  try {
    // The schedule, and DuckLake's maintenance, could each overlap the ingest.
    await admin.query("UPDATE cron.job SET active = false WHERE jobname = $1", [
      job,
    ]);
    await admin.query("ALTER SYSTEM SET ducklake.maintenance_enabled = off");
    await admin.query("SELECT pg_reload_conf()");
    const [found] = await admin.query<{ command: string }[]>(
      "SELECT command FROM cron.job WHERE jobname = $1",
      [job],
    );
    await dataSource.query(found?.command ?? "missing job");
  } finally {
    await admin.destroy();
  }
}

/**
 * Starts a migrated `lexico_testing` database, connected as the API connects, from `LEXICO_POSTGRES_*` alone. `close` also removes the admin login.
 */
export async function startLexicoDatabaseTestingModule(
  entities: DatabaseTestingModuleOptions["entities"],
): Promise<DatabaseTestingModule> {
  vi.stubEnv("POSTGRES_DB", "postgres");
  vi.stubEnv("POSTGRES_PASSWORD", "postgres");
  vi.stubEnv("POSTGRES_USER", "postgres");

  try {
    const database = await startDatabaseTestingModule({
      analytical: true,
      database: LexicoDatabaseModule,
      entities,
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
      validate: (config) => environmentSchema.parse(config),
    });

    return {
      ...database,
      close: async (): Promise<void> => {
        try {
          await database.close();
        } finally {
          vi.unstubAllEnvs();
        }
      },
    };
  } catch (error) {
    vi.unstubAllEnvs();
    throw error;
  }
}
