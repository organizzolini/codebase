import { MEANDER_WRITE_LOCK_KEY } from "../../database.constants";

import type { DataSource, EntityManager } from "typeorm";

// 🌎 Public Functions

/**
 * Runs `work` in a transaction holding the meander writers' lock, so a second
 * writer waits for the first rather than failing on its rows.
 */
export async function inMeanderWriteTransaction<Result>(
  dataSource: DataSource,
  work: (manager: EntityManager) => Promise<Result>,
): Promise<Result> {
  return dataSource.transaction(async (manager) => {
    // The lock lives and dies with the transaction, so it survives a pooler.
    await manager.query(
      `SELECT pg_advisory_xact_lock(${String(MEANDER_WRITE_LOCK_KEY)})`,
    );

    return work(manager);
  });
}

// 🔏 Private Functions
// 📤 Exports
