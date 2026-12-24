import { pauseCronJob } from "@codebase/persistence/testing";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DataSource } from "typeorm";

/** The analytical ingest's job: its database, then its schema. */
export const ANALYTICAL_INGEST_JOB =
  "ingest_analytical_data/caelundas_testing/caelundas";

/**
 * Runs the pending migrations older than the named one, leaving it pending.
 */
export async function runMigrationsBefore(
  database: DatabaseTestingModule,
  timestamp: string,
  dataSource: DataSource = database.dataSource,
): Promise<number> {
  const { migrations } = dataSource;
  const later = migrations.filter(
    ({ name = "" }) => name >= `Migration${timestamp}`,
  );

  for (const migration of later) {
    migrations.splice(migrations.indexOf(migration), 1);
  }

  try {
    const applied = await dataSource.runMigrations({ transaction: "each" });

    return applied.length;
  } finally {
    migrations.push(...later);
  }
}

/**
 * Reverts through the named migration, newest first, and answers how many.
 * The ingest is paused first: a revert can deadlock with a running one.
 */
export async function undoMigrationsThrough(
  database: DatabaseTestingModule,
  timestamp: string,
  dataSource: DataSource = database.dataSource,
): Promise<number> {
  const applied = await dataSource.query<unknown[]>(
    `select from migrations where "timestamp" >= $1`,
    [timestamp],
  );
  const reverted = applied.length;

  await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);

  for (let count = 0; count < reverted; count += 1) {
    await dataSource.undoLastMigration();
  }

  return reverted;
}
