import type { DataSource } from "typeorm";

/**
 * Reverts a fully migrated database through the named migration, newest
 * first, and answers how many it reverted, so a test need not count them.
 */
export async function undoMigrationsThrough(
  dataSource: DataSource,
  timestamp: string,
): Promise<number> {
  const reverted = dataSource.migrations.filter(
    ({ name = "" }) => name >= `Migration${timestamp}`,
  ).length;

  for (let count = 0; count < reverted; count += 1) {
    await dataSource.undoLastMigration();
  }

  return reverted;
}
