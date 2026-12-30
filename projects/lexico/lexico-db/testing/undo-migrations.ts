import { pauseCronJob } from "@codebase/persistence/testing";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { DataSource } from "typeorm";

/** The analytical ingest's job: its database, then its schema. */
export const ANALYTICAL_INGEST_JOB =
  "ingest_analytical_data/lexico_testing/lexico";

/**
 * Reverts the newest migrations, one at a time. The ingest is paused first: a
 * revert can deadlock with a running one, and running the migrations again
 * schedules it anew.
 */
export async function undoMigrations(
  container: StartedPostgresContainer,
  dataSource: DataSource,
  count: number,
): Promise<void> {
  await pauseCronJob(container.admin, ANALYTICAL_INGEST_JOB);

  for (let undone = 0; undone < count; undone += 1) {
    await dataSource.undoLastMigration();
  }
}
