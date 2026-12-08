import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A table's columns, with primary-key and match-key flags. */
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

/** The result rows of {@link POSTGRES_MERGE_COLUMNS_SQL}. */
export const POSTGRES_MERGE_COLUMNS_SCHEMA = z.array(
  z.object({
    match_key: z.boolean(),
    name: z.string(),
    nullable: z.boolean(),
    primary_key: z.boolean(),
  }),
);

/** The table's natural-key index, if usable and NULLS NOT DISTINCT. */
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

/** Message: tables with no natural or primary key. */
export const missingMatchKeyMessage = (tables: readonly string[]): string =>
  `Cannot merge ${tables.join(", ")}: ${tables.length === 1 ? "it has" : "they have"} no natural key and no primary key to match rows by.`;

/** Message: an unusable natural-key index. */
export const unusableNaturalKeyMessage = (
  table: string,
  index: string,
): string =>
  `Cannot merge ${table}: its natural key ${index} is partial, an expression, invalid, or not unique, so it cannot match rows. Recreate it as a plain unique index.`;

/** Message: a nullable natural key treating NULLs as distinct. */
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
