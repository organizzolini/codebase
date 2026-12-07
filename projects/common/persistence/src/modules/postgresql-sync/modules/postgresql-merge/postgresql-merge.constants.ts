import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Rows read from the source and upserted per page. */
export const POSTGRES_MERGE_BATCH_ROWS = 2000;

/**
 * A table's fillable columns, quoted as SQL needs them, which form its primary key, and which the rows
 * are matched on: the `<table>_natural_key` unique index, else the primary key.
 */
export const POSTGRES_MERGE_COLUMNS_SQL = `SELECT quote_ident(a.attname) AS name, NOT a.attnotnull AS nullable, (p.indrelid IS NOT NULL) AS primary_key, (m.indrelid IS NOT NULL) AS match_key
FROM pg_attribute a
LEFT JOIN pg_index p ON p.indrelid = a.attrelid AND p.indisprimary AND a.attnum = ANY (p.indkey)
LEFT JOIN LATERAL (
  SELECT i.indrelid, i.indkey, i.indnkeyatts
  FROM pg_index i
  JOIN pg_class ic ON ic.oid = i.indexrelid
  JOIN pg_class tc ON tc.oid = i.indrelid
  WHERE i.indrelid = a.attrelid AND i.indisunique AND (i.indisprimary OR ic.relname = tc.relname || '_natural_key')
  ORDER BY i.indisprimary
  LIMIT 1
) m ON a.attnum = ANY ((m.indkey::int2[])[0:m.indnkeyatts - 1])
WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = ''
ORDER BY a.attnum`;

/**
 * The table's `<table>_natural_key` index, if any: whether it can be a conflict
 * target, and whether it lets NULLs differ though a key column is nullable.
 */
export const POSTGRES_MERGE_NATURAL_KEY_SQL = `SELECT ic.relname AS index_name,
  (i.indpred IS NOT NULL OR i.indexprs IS NOT NULL OR NOT i.indisvalid OR NOT i.indisunique) AS unusable,
  (NOT i.indnullsnotdistinct AND EXISTS (
    SELECT 1 FROM pg_attribute k
    WHERE k.attrelid = i.indrelid AND k.attnum = ANY ((i.indkey::int2[])[0:i.indnkeyatts - 1]) AND NOT k.attnotnull
  )) AS nulls_distinct
FROM pg_index i
JOIN pg_class ic ON ic.oid = i.indexrelid
JOIN pg_class tc ON tc.oid = i.indrelid
WHERE i.indrelid = $1::regclass AND ic.relname = tc.relname || '_natural_key'`;

/** The result rows of {@link POSTGRES_MERGE_NATURAL_KEY_SQL}. */
export const POSTGRES_MERGE_NATURAL_KEY_SCHEMA = z.array(
  z.object({
    index_name: z.string(),
    nulls_distinct: z.boolean(),
    unusable: z.boolean(),
  }),
);

/** Foreign keys among the selected tables; `$1` holds their quoted names. */
export const POSTGRES_MERGE_REFERENCES_SQL = `SELECT cn.nspname || '.' || cc.relname AS child, pn.nspname || '.' || pc.relname AS parent
FROM pg_constraint k
JOIN pg_class cc ON cc.oid = k.conrelid
JOIN pg_namespace cn ON cn.oid = cc.relnamespace
JOIN pg_class pc ON pc.oid = k.confrelid
JOIN pg_namespace pn ON pn.oid = pc.relnamespace
WHERE k.contype = 'f' AND k.conrelid <> k.confrelid
  AND k.conrelid = ANY ($1::regclass[]) AND k.confrelid = ANY ($1::regclass[])`;

/**
 * Foreign keys of the selected tables (`$1`, quoted names), to whatever
 * parent, a composite one by its first column: a parent outside the selection is looked up, not merged.
 */
export const POSTGRES_MERGE_FOREIGN_KEYS_SQL = `SELECT cn.nspname || '.' || cc.relname AS child, k.conname AS name, cardinality(k.conkey) AS width, quote_ident(ca.attname) AS child_column, NOT ca.attnotnull AS nullable, pn.nspname || '.' || pc.relname AS parent, quote_ident(pa.attname) AS parent_column
FROM pg_constraint k
JOIN pg_class cc ON cc.oid = k.conrelid
JOIN pg_namespace cn ON cn.oid = cc.relnamespace
JOIN pg_class pc ON pc.oid = k.confrelid
JOIN pg_namespace pn ON pn.oid = pc.relnamespace
JOIN pg_attribute ca ON ca.attrelid = k.conrelid AND ca.attnum = k.conkey[1]
JOIN pg_attribute pa ON pa.attrelid = k.confrelid AND pa.attnum = k.confkey[1]
WHERE k.contype = 'f' AND k.conrelid = ANY ($1::regclass[])
ORDER BY cc.relname, ca.attname`;

/** The result rows of {@link POSTGRES_MERGE_FOREIGN_KEYS_SQL}. */
export const POSTGRES_MERGE_FOREIGN_KEYS_SCHEMA = z.array(
  z.object({
    child: z.string(),
    child_column: z.string(),
    name: z.string(),
    nullable: z.boolean(),
    parent: z.string(),
    parent_column: z.string(),
    width: z.number(),
  }),
);

/** Rows of one text value, such as the ids a check found. */
export const POSTGRES_MERGE_VALUES_SCHEMA = z.array(
  z.object({ value: z.string() }),
);

/** Rows saying whether a row the second pass changed was already written. */
export const POSTGRES_MERGE_TOUCHED_SCHEMA = z.array(
  z.object({ touched: z.boolean() }),
);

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

/** The result rows of {@link POSTGRES_MERGE_COLUMNS_SQL}. */
export const POSTGRES_MERGE_COLUMNS_SCHEMA = z.array(
  z.object({
    match_key: z.boolean(),
    name: z.string(),
    nullable: z.boolean(),
    primary_key: z.boolean(),
  }),
);

/** The result rows of {@link POSTGRES_MERGE_REFERENCES_SQL}. */
export const POSTGRES_MERGE_REFERENCES_SCHEMA = z.array(
  z.object({ child: z.string(), parent: z.string() }),
);

/** One row per upserted row: `true` when inserted. */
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

/** Message: tables with neither a natural key nor a primary key, which cannot say which rows exist. */
export const missingMatchKeyMessage = (tables: readonly string[]): string =>
  `Cannot merge ${tables.join(", ")}: ${tables.length === 1 ? "it has" : "they have"} no natural key and no primary key to match rows by.`;

/** Message: a natural-key index that cannot be an upsert's conflict target. */
export const unusableNaturalKeyMessage = (
  table: string,
  index: string,
): string =>
  `Cannot merge ${table}: its natural key ${index} is partial, an expression, invalid, or not unique, so it cannot match rows. Recreate it as a plain unique index.`;

/** Message: a natural key over nullable columns whose index treats NULLs as different. */
export const nullsDistinctNaturalKeyMessage = (
  table: string,
  index: string,
): string =>
  `Cannot merge ${table}: its natural key ${index} has nullable columns but is not NULLS NOT DISTINCT, so rows with a NULL would never match. Recreate it with NULLS NOT DISTINCT.`;

/** Message: a table whose columns differ between the source and the target. */
export const columnMismatchMessage = (
  table: string,
  onlySource: readonly string[],
  onlyTarget: readonly string[],
): string =>
  `Cannot merge ${table}: its columns differ. Only in the source: ${onlySource.join(", ") || "none"}. Only in the target: ${onlyTarget.join(", ") || "none"}. Run the migrations on the side that is behind.`;

/** Message: foreign-key values whose parent rows the target does not have. */
export const unresolvedReferenceMessage = ({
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
  `Cannot merge ${table}: its foreign key ${column} references ${parent} rows (source ids ${values.join(", ")}) that the target lacks. Merge ${parent} too, or merge it first.`;

/** Message: a new row whose primary key a different target row already holds. */
export const keyCollisionMessage = (
  table: string,
  values: readonly string[],
): string =>
  `Cannot merge ${table}: new rows have primary keys (${values.join(", ")}) that different rows of the target already use. Rows are matched on the natural key, so give the target's rows other ids first.`;

/** Message: a composite foreign key to a parent whose ids differ between databases. */
export const compositeKeyMessage = ({
  child,
  name,
  parent,
}: {
  child: string;
  name: string;
  parent: string;
}): string =>
  `Cannot merge ${child}: its foreign key ${name} has several columns and references ${parent}, whose ids are translated between databases, which a composite key cannot be. Merge ${child} without ${parent}, or use a one-column key.`;
