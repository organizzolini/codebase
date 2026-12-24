import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every column pair of each foreign key among the tables `$1` names. */
export const POSTGRES_MERGE_LIMIT_KEYS_SQL = `SELECT cn.nspname || '.' || cc.relname AS child, pn.nspname || '.' || pc.relname AS parent, quote_ident(pn.nspname) || '.' || quote_ident(pc.relname) AS parent_name, json_agg(json_build_object('child', quote_ident(ca.attname), 'parent', quote_ident(pa.attname)) ORDER BY pair.position) AS columns, every(ca.attnotnull) AS not_null
FROM pg_constraint k
JOIN pg_class cc ON cc.oid = k.conrelid
JOIN pg_namespace cn ON cn.oid = cc.relnamespace
JOIN pg_class pc ON pc.oid = k.confrelid
JOIN pg_namespace pn ON pn.oid = pc.relnamespace
CROSS JOIN LATERAL generate_subscripts(k.conkey, 1) AS pair(position)
JOIN pg_attribute ca ON ca.attrelid = k.conrelid AND ca.attnum = k.conkey[pair.position]
JOIN pg_attribute pa ON pa.attrelid = k.confrelid AND pa.attnum = k.confkey[pair.position]
WHERE k.contype = 'f' AND k.conrelid = ANY ($1::regclass[]) AND k.confrelid = ANY ($1::regclass[])
GROUP BY k.oid, cn.nspname, cc.relname, pn.nspname, pc.relname
ORDER BY cc.relname, k.conname`;

/** The result rows of {@link POSTGRES_MERGE_LIMIT_KEYS_SQL}. */
export const POSTGRES_MERGE_LIMIT_KEYS_SCHEMA = z.array(
  z.object({
    child: z.string(),
    columns: z.array(z.object({ child: z.string(), parent: z.string() })),
    not_null: z.boolean(),
    parent: z.string(),
    parent_name: z.string(),
  }),
);

/** Message: foreign keys that lead from limited tables back to themselves. */
export const limitCycleMessage = (tables: readonly string[]): string =>
  `Cannot limit rows by --filter: foreign keys lead from ${tables.join(", ")} back to itself, so which rows to copy cannot be worked out. Sync without --filter.`;

/** Message: a filter on a table outside the sync. */
export const skippedFilterMessage = (table: string): string =>
  `--filter names ${table}, which is not being synced: add it with --table, or drop the filter`;

/** Message: a filter whose condition no source row meets. */
export const emptyFilterMessage = (table: string, condition: string): string =>
  `--filter ${table}=${condition} matches no rows of the source, so nothing was synced`;
