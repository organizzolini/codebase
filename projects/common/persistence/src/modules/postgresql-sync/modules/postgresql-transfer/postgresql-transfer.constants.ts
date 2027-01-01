import type { PostgresMergeResult } from "../postgresql-merge/postgresql-merge.types";
import type {
  PostgresqlTransferLabels,
  PostgresqlTransferPlan,
} from "./postgresql-transfer.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Both sides of a replace carry the tables' definitions and their rows. */
export const POSTGRESQL_TRANSFER_REPLACE_CONTENT = { data: true, ddl: true };

/** A sync that cannot run, found before anything is written. */
export class PostgresqlTransferError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlTransferError.name;
  }
}

/** Message: the source schema holds nothing to sync. */
export const noTablesMessage = (schema: string, source: string): string =>
  `${source} has no tables in schema ${schema} to sync: name some with --table, or check the project and environment`;

/** Message: the migrations each side of a replace lacks, by its label. */
export const migrationsDifferMessage = (
  missing: Readonly<Record<string, readonly string[]>>,
): string =>
  `Cannot replace between databases on different migrations. ${Object.entries(
    missing,
  )
    .filter(([, names]) => names.length > 0)
    .map(([label, names]) => `${label} has not run ${names.join(", ")}`)
    .join("; ")}. Run the migrations there first; nothing was changed.`;

/** Log: the dry run of a replace. */
export const replaceDryRunMessage = (
  tables: readonly string[],
  source: string,
  target: string,
): string =>
  `🔍 Previewing a replace that would drop and recreate ${tables.join(", ")} in ${target} from ${source}, deleting every row they hold there; nothing was written`;

/** Log: a merged table, or what a dry run found to merge. */
export const mergedTableMessage = (
  { inserted, table, updated }: PostgresMergeResult,
  dryRun: boolean,
): string =>
  dryRun
    ? `📋 Previewed ${table}: ${String(inserted)} to insert, ${String(updated)} to update`
    : `📋 Merged ${table}: ${String(inserted)} inserted, ${String(updated)} updated`;

/** Log: the views refreshed, or what a dry run would refresh. */
export const refreshedViewsMessage = (
  views: readonly string[],
  dryRun: boolean,
  target: string,
): string => {
  if (views.length === 0)
    return `🔁 Skipped refreshing: no materialized views in ${target}`;
  const verb = dryRun ? "Previewed refreshing" : "Refreshed";
  return `🔁 ${verb} the materialized views of ${target}: ${views.join(", ")}`;
};

/** Log: what a sync is about to do. */
export const transferStartMessage = (
  { mode }: Pick<PostgresqlTransferPlan, "mode">,
  tables: readonly string[],
  { source, target }: PostgresqlTransferLabels,
): string =>
  `🔄 Syncing ${String(tables.length)} ${tables.length === 1 ? "table" : "tables"} by ${mode} from ${source} to ${target}`;

/** Log: the end of a sync. */
export const transferDoneMessage = (dryRun: boolean, target: string): string =>
  dryRun
    ? `🔍 Previewed the sync; nothing was written to ${target}`
    : `✅ Synced ${target}`;
