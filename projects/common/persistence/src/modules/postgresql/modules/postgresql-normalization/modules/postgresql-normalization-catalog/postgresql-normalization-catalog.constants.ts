import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The relations of schemas `$1`, or all non-system ones, but the tables `$2`. Locks none. */
export const POSTGRES_NORMALIZATION_RELATIONS_SQL = `SELECT n.nspname || '.' || c.relname AS name,
  CASE
    WHEN strpos(n.nspname, '.') > 0 THEN 'a schema with a dot in its name'
    WHEN c.relkind = 'v' THEN 'a view'
    WHEN c.relkind = 'm' THEN 'a materialized view'
    WHEN c.relkind = 'f' THEN 'a foreign table'
    WHEN am.amname = 'ducklake' THEN 'a DuckLake table'
    WHEN NOT (has_schema_privilege(n.oid, 'USAGE') AND has_table_privilege(c.oid, 'SELECT')) THEN 'the login may not read all of it'
    WHEN row_security_active(c.oid) THEN 'row security may hide rows from the login'
  END AS skip_reason,
  (WITH RECURSIVE parts AS (
      SELECT c.oid
      UNION ALL
      SELECT i.inhrelid FROM parts JOIN pg_inherits i ON i.inhparent = parts.oid WHERE c.relkind = 'p'
    )
    SELECT coalesce(sum(greatest(counted.reltuples, 0)), 0)::float8
    FROM parts JOIN pg_class counted ON counted.oid = parts.oid
    WHERE counted.relkind <> 'p'
  ) AS estimated_rows,
  (SELECT coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'comment', (SELECT note.description FROM pg_description note WHERE note.classoid = 'pg_class'::regclass AND note.objoid = c.oid AND note.objsubid = a.attnum),
      'generated', a.attgenerated <> '',
      'name', a.attname,
      'nullable', NOT a.attnotnull,
      'type', format_type(a.atttypid, a.atttypmod)
    )) ORDER BY a.attnum), '[]')
    FROM pg_attribute a
    WHERE a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
  ) AS columns,
  (SELECT to_jsonb(array_agg(a.attname ORDER BY key.position))
    FROM pg_index i
    CROSS JOIN unnest(i.indkey) WITH ORDINALITY AS key(attnum, position)
    JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = key.attnum
    WHERE i.indrelid = c.oid AND i.indisprimary AND key.position <= i.indnkeyatts
  ) AS primary_key,
  (SELECT coalesce(jsonb_agg(unique_key.columns ORDER BY unique_key.is_primary DESC, unique_key.numbers), '[]')
    FROM (
      SELECT plain.columns, count(*) FILTER (WHERE plain.indisprimary) > 0 AS is_primary, min(plain.numbers) AS numbers
      FROM (
        SELECT i.indisprimary, array_agg(a.attname ORDER BY key.position) AS columns, array_agg(key.attnum ORDER BY key.position) AS numbers
        FROM pg_index i
        CROSS JOIN unnest(i.indkey) WITH ORDINALITY AS key(attnum, position)
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = key.attnum
        WHERE i.indrelid = c.oid AND i.indisunique AND i.indisvalid AND i.indpred IS NULL AND i.indexprs IS NULL
          AND key.position <= i.indnkeyatts
        GROUP BY i.indexrelid, i.indisprimary, i.indnullsnotdistinct
        HAVING i.indnullsnotdistinct OR every(a.attnotnull)
      ) AS plain
      GROUP BY plain.columns
    ) AS unique_key
  ) AS unique_keys,
  (SELECT coalesce(jsonb_agg(jsonb_build_object(
      'columns', (SELECT jsonb_agg(a.attname ORDER BY key.position)
        FROM unnest(f.conkey) WITH ORDINALITY AS key(attnum, position)
        JOIN pg_attribute a ON a.attrelid = f.conrelid AND a.attnum = key.attnum),
      'referencedColumns', (SELECT jsonb_agg(a.attname ORDER BY key.position)
        FROM unnest(f.confkey) WITH ORDINALITY AS key(attnum, position)
        JOIN pg_attribute a ON a.attrelid = f.confrelid AND a.attnum = key.attnum),
      'referencedTable', referenced_schema.nspname || '.' || referenced.relname
    ) ORDER BY f.conkey), '[]')
    FROM pg_constraint f
    JOIN pg_class referenced ON referenced.oid = f.confrelid
    JOIN pg_namespace referenced_schema ON referenced_schema.oid = referenced.relnamespace
    WHERE f.conrelid = c.oid AND f.contype = 'f' AND f.conparentid = 0
  ) AS foreign_keys
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_am am ON am.oid = c.relam
WHERE c.relkind IN ('r', 'p', 'v', 'm', 'f') AND NOT c.relispartition AND c.relname <> ALL ($2::text[])
  AND CASE
    WHEN $1::text[] IS NULL THEN n.nspname <> 'information_schema' AND NOT starts_with(n.nspname, 'pg_')
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.deptype = 'e' AND (
          (d.classid = 'pg_class'::regclass AND d.objid = c.oid)
          OR (d.classid = 'pg_namespace'::regclass AND d.objid = n.oid)
        )
      )
    ELSE n.nspname = ANY ($1::text[])
  END
ORDER BY n.nspname COLLATE "C", c.relname COLLATE "C"`;

/** The result rows of {@link POSTGRES_NORMALIZATION_RELATIONS_SQL}. */
export const POSTGRES_NORMALIZATION_RELATIONS_SCHEMA = z.array(
  z.object({
    columns: z.array(
      z.object({
        comment: z.string().exactOptional(),
        generated: z.boolean(),
        name: z.string(),
        nullable: z.boolean(),
        type: z.string(),
      }),
    ),
    estimated_rows: z.number(),
    foreign_keys: z.array(
      z.object({
        columns: z.array(z.string()),
        referencedColumns: z.array(z.string()),
        referencedTable: z.string(),
      }),
    ),
    name: z.string(),
    primary_key: z.array(z.string()).nullable(),
    skip_reason: z.string().nullable(),
    unique_keys: z.array(z.array(z.string())),
  }),
);
