import { pauseCronJob } from "@codebase/persistence/testing";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DataSource } from "typeorm";

/** The analytical ingest's job: its database, then its schema. */
export const ANALYTICAL_INGEST_JOB =
  "ingest_analytical_data/caelundas_testing/caelundas";

/**
 * Reverts through the named migration, newest first, and answers how many.
 * The ingest is paused first: a revert can deadlock with a running one.
 */
export async function undoMigrationsThrough(
  database: DatabaseTestingModule,
  timestamp: string,
  dataSource: DataSource = database.dataSource,
): Promise<number> {
  const reverted = dataSource.migrations.filter(
    ({ name = "" }) => name >= `Migration${timestamp}`,
  ).length;

  await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);

  for (let count = 0; count < reverted; count += 1) {
    await dataSource.undoLastMigration();
  }

  return reverted;
}
