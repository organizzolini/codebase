// ♟️ Constants

import type { PostgresMergeResult } from "./modules/postgresql-merge/postgresql-merge.types";
import type {
  PostgresqlSyncLabels,
  PostgresqlSyncPlan,
} from "./postgresql-sync.types";

/** Both sides of a replace carry the tables' definitions and their rows. */
export const POSTGRESQL_SYNC_REPLACE_CONTENT = { data: true, ddl: true };

/** A sync that cannot run, found before anything is written. */
export class PostgresqlSyncError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlSyncError.name;
  }
}

/** Message: the source schema holds nothing to sync. */
export const noTablesMessage = (schema: string, source: string): string =>
  `${source} has no tables in schema ${schema} to sync: name some with --table, or check the project and environment`;

/** Log: the dry run of a replace. */
export const replaceDryRunMessage = (
  tables: readonly string[],
  source: string,
  target: string,
): string =>
  `🔍 Dry run: would drop and recreate ${tables.join(", ")} in ${target} from ${source}, deleting every row they hold there; nothing was written`;

/** Log: a merged table. */
export const mergedTableMessage = ({
  inserted,
  table,
  updated,
}: PostgresMergeResult): string =>
  `📋 ${table}: ${String(inserted)} inserted, ${String(updated)} updated`;

/** Log: what a sync is about to do. */
export const syncStartMessage = (
  { direction, mode }: Pick<PostgresqlSyncPlan, "direction" | "mode">,
  tables: readonly string[],
  { source, target }: PostgresqlSyncLabels,
): string =>
  `${direction === "push" ? "📤 Pushing" : "📥 Pulling"} ${String(tables.length)} ${tables.length === 1 ? "table" : "tables"} by ${mode} from ${source} to ${target}`;

/** Log: the end of a sync. */
export const syncDoneMessage = (dryRun: boolean, target: string): string =>
  dryRun
    ? `🔍 Dry run: nothing was written to ${target}`
    : `✅ Synced ${target}`;
