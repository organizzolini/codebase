// ♟️ Constants

import { z } from "zod";

/** Rows read from the source and upserted into the target at a time. */
export const POSTGRES_MERGE_BATCH_ROWS = 2000;

/**
 * The columns of a table that an insert can fill, and which of them form its primary key.
 * Generated columns are left out, since an insert cannot fill them.
 */
export const POSTGRES_MERGE_COLUMNS_SQL = `SELECT a.attname AS name, (i.indrelid IS NOT NULL) AS primary_key
FROM pg_attribute a
LEFT JOIN pg_index i ON i.indrelid = a.attrelid AND i.indisprimary AND a.attnum = ANY (i.indkey)
WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = ''
ORDER BY a.attnum`;

/** The foreign keys that join the selected tables, `$1` being their quoted names. */
export const POSTGRES_MERGE_REFERENCES_SQL = `SELECT cn.nspname || '.' || cc.relname AS child, pn.nspname || '.' || pc.relname AS parent
FROM pg_constraint k
JOIN pg_class cc ON cc.oid = k.conrelid
JOIN pg_namespace cn ON cn.oid = cc.relnamespace
JOIN pg_class pc ON pc.oid = k.confrelid
JOIN pg_namespace pn ON pn.oid = pc.relnamespace
WHERE k.contype = 'f' AND k.conrelid <> k.confrelid
  AND k.conrelid = ANY ($1::regclass[]) AND k.confrelid = ANY ($1::regclass[])`;

/** One page of a table's rows as JSON text, so no number or date passes through JavaScript. */
export const POSTGRES_MERGE_BATCH_SCHEMA = z
  .tuple([z.object({ count: z.number(), rows: z.string() })])
  .transform(([batch]) => batch);

/** Whatever rows a statement returns, which the caller then parses. */
export const POSTGRES_MERGE_ROWS_SCHEMA = z.array(z.unknown());

/** The result rows of {@link POSTGRES_MERGE_COLUMNS_SQL}. */
export const POSTGRES_MERGE_COLUMNS_SCHEMA = z.array(
  z.object({ name: z.string(), primary_key: z.boolean() }),
);

/** The result rows of {@link POSTGRES_MERGE_REFERENCES_SQL}. */
export const POSTGRES_MERGE_REFERENCES_SCHEMA = z.array(
  z.object({ child: z.string(), parent: z.string() }),
);

/** One row per upserted row: `true` when the row was inserted, not updated. */
export const POSTGRES_MERGE_UPSERT_SCHEMA = z.array(
  z.object({ inserted: z.boolean() }),
);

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

/** Message: tables with no primary key, which cannot say which rows exist. */
export const missingPrimaryKeyMessage = (tables: readonly string[]): string =>
  `Cannot merge ${tables.join(", ")}: ${tables.length === 1 ? "it has" : "they have"} no primary key to match rows by. Replace ${tables.length === 1 ? "it" : "them"} instead.`;
