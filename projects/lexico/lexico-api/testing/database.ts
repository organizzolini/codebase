import { DataSource } from "typeorm";
import { vi } from "vitest";

import {
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
} from "@codebase/lexico-db";
import {
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { environmentSchema } from "../src/lexico-api.constants";

import type {
  DatabaseTestingModule,
  DatabaseTestingModuleOptions,
} from "@codebase/persistence/testing";

/** Starting Postgres and running every migration takes longer than a test. */
export const DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The analytical ingest's job: its database, then its schema. */
const ANALYTICAL_INGEST_JOB = "ingest_analytical_data/lexico_testing/lexico";

/** Copies the dictionary's tables now, as the paused cron job would. */
export async function ingestAnalytical({
  container,
  dataSource,
}: DatabaseTestingModule): Promise<void> {
  const admin = await new DataSource({
    type: "postgres",
    ...container.admin,
  }).initialize();

  try {
    const [found] = await admin.query<{ command: string }[]>(
      "SELECT command FROM cron.job WHERE jobname = $1",
      [ANALYTICAL_INGEST_JOB],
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
      database: LexicoDatabaseModule,
      entities,
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
      validate: (config) => environmentSchema.parse(config),
    });

    try {
      await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);
    } catch (error) {
      await database.close();
      throw error;
    }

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
