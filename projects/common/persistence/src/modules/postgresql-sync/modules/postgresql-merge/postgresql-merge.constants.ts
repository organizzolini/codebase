import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Rows read from the source and upserted per page. */
export const POSTGRES_MERGE_PAGE_ROWS = 2000;

/** The rows a cursor fetch returns: each one row as JSON text. */
export const POSTGRES_MERGE_FETCH_SCHEMA = z.array(
  z.object({ row: z.string() }),
);

/** A table's columns that a sequence or identity feeds, with that sequence. */
export const POSTGRES_MERGE_SEQUENCES_SQL = `SELECT a.attname AS name, pg_get_serial_sequence($1, a.attname) AS sequence
FROM pg_attribute a
WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped
  AND pg_get_serial_sequence($1, a.attname) IS NOT NULL`;

/** The rows of {@link POSTGRES_MERGE_SEQUENCES_SQL}. */
export const POSTGRES_MERGE_SEQUENCES_SCHEMA = z.array(
  z.object({ name: z.string(), sequence: z.string() }),
);

/** Whatever rows a statement returns, which the caller then parses. */
export const POSTGRES_MERGE_ROWS_SCHEMA = z.array(z.unknown());

/**
 * A merge that did not happen: a table that cannot be merged, or a database
 * that refused it. Nothing was written. Its message never carries a password.
 */
export class PostgresMergeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresMergeError.name;
  }
}

/** Message: the database refused the merge, and rolled it back. */
export const mergeFailedMessage = (detail: string): string =>
  `Merge failed, and nothing was changed: ${detail}`;
