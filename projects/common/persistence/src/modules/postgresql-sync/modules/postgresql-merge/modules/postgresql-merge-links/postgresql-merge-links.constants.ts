import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Foreign keys of the selected tables (`$1`). */
export const POSTGRES_MERGE_FOREIGN_KEYS_SQL = `SELECT cn.nspname || '.' || cc.relname AS child, k.conname AS name, cardinality(k.conkey) AS width, quote_ident(ca.attname) AS child_column, NOT ca.attnotnull AS nullable, pn.nspname || '.' || pc.relname AS parent, quote_ident(pa.attname) AS parent_column, EXISTS (SELECT 1 FROM pg_constraint c WHERE c.conrelid = k.conrelid AND c.contype = 'c' AND k.conkey[1] = ANY (c.conkey)) AS checked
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
    checked: z.boolean(),
    child: z.string(),
    child_column: z.string(),
    name: z.string(),
    nullable: z.boolean(),
    parent: z.string(),
    parent_column: z.string(),
    width: z.number(),
  }),
);

/** Parent-child pairs of the selected tables' foreign keys; `$1` holds names. */
export const POSTGRES_MERGE_PARENT_CHILD_SQL = `SELECT cn.nspname || '.' || cc.relname AS child, pn.nspname || '.' || pc.relname AS parent
FROM pg_constraint k
JOIN pg_class cc ON cc.oid = k.conrelid
JOIN pg_namespace cn ON cn.oid = cc.relnamespace
JOIN pg_class pc ON pc.oid = k.confrelid
JOIN pg_namespace pn ON pn.oid = pc.relnamespace
WHERE k.contype = 'f' AND k.conrelid <> k.confrelid
  AND k.conrelid = ANY ($1::regclass[]) AND k.confrelid = ANY ($1::regclass[])`;

/** The result rows of {@link POSTGRES_MERGE_PARENT_CHILD_SQL}. */
export const POSTGRES_MERGE_PARENT_CHILD_SCHEMA = z.array(
  z.object({ child: z.string(), parent: z.string() }),
);

/** Message: a composite foreign key to a translated parent. */
export const compositeForeignKeyMessage = ({
  child,
  name,
  parent,
}: {
  child: string;
  name: string;
  parent: string;
}): string =>
  `Cannot merge ${child}: its foreign key ${name} has several columns and references ${parent}, whose ids are translated between databases, which a composite key cannot be. Use a one-column key.`;
