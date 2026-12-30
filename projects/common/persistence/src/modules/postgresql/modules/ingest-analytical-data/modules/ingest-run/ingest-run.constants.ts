// 🔐 Private Constants

// 🔑 Public Constants

/** Ends the name of the view a table is copied from. */
export const SOURCE_VIEW_SUFFIX = "_source";

/** An ingest that cannot run, found before anything is written. */
export class IngestRunError extends Error {
  constructor(message: string) {
    super(message);
    this.name = IngestRunError.name;
  }
}

/** Log: what an ingest is about to do. */
export const ingestStartMessage = (
  { replace, schema }: { readonly replace: boolean; readonly schema: string },
  tables: readonly string[],
  target: string,
): string =>
  `🔄 ${replace ? "Rebuilding" : "Ingesting"} ${String(tables.length)} ${tables.length === 1 ? "table" : "tables"} into ${schema}_analytical in ${target}: ${tables.join(", ")}`;

/** Log: the rows a dry run would copy from one table. */
export const ingestPreviewMessage = (table: string, rows: number): string =>
  `📋 Previewing ${table}: ${String(rows)} ${rows === 1 ? "row" : "rows"} to copy`;

/** Log: the end of an ingest, or of a dry run. */
export const ingestDoneMessage = (dryRun: boolean, target: string): string =>
  dryRun
    ? `🔍 Previewed the ingest into ${target}; nothing was written`
    : `✅ Ingested ${target}`;
