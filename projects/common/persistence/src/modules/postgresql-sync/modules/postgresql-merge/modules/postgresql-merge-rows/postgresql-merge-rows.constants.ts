import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Rows of one text value, such as the ids a check found. */
export const POSTGRES_MERGE_VALUES_SCHEMA = z.array(
  z.object({ value: z.string() }),
);

/** Rows saying whether a row the deferred write changed was already written. */
export const POSTGRES_MERGE_TOUCHED_SCHEMA = z.array(
  z.object({ touched: z.boolean() }),
);

/** One row per upserted row: `true` when inserted. */
export const POSTGRES_MERGE_UPSERT_SCHEMA = z.array(
  z.object({ inserted: z.boolean() }),
);

/** Message: foreign-key values whose parent rows the target does not have. */
export const unresolvedLinkMessage = ({
  column,
  parent,
  table,
  values,
}: {
  column: string;
  parent: string;
  table: string;
  values: readonly string[];
}): string =>
  `Cannot merge ${table}: its foreign key ${column} references ${parent} rows (source ids ${values.join(", ")}) that the target lacks. ${parent === table ? "Those rows form a loop, which a checked self-reference cannot hold." : `Merge ${parent} too, or merge it first.`}`;

/** Message: a new row colliding on a primary key. */
export const primaryKeyCollisionMessage = (
  table: string,
  values: readonly string[],
): string =>
  `Cannot merge ${table}: new rows have primary keys (${values.join(", ")}) that different rows of the target already use. Rows are matched on the natural key, so give the target's rows other ids first.`;

/** A table's columns that a sequence or identity feeds, with that sequence. */
export const POSTGRES_MERGE_SEQUENCES_SQL = `SELECT a.attname AS name, pg_get_serial_sequence($1, a.attname) AS sequence
FROM pg_attribute a
WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped
  AND pg_get_serial_sequence($1, a.attname) IS NOT NULL`;

/** The rows of {@link POSTGRES_MERGE_SEQUENCES_SQL}. */
export const POSTGRES_MERGE_SEQUENCES_SCHEMA = z.array(
  z.object({ name: z.string(), sequence: z.string() }),
);
