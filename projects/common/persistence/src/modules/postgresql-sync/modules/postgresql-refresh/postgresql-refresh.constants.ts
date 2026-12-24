import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

// A view may read another through plain views, so every `_RETURN` rule is followed. A view reads all that those it reads do, and them too, so the count orders them.
/** The materialized views of schema `$1`, each after those it reads. */
export const POSTGRESQL_REFRESH_VIEWS_SQL = `WITH RECURSIVE reads AS (
  SELECT r.ev_class AS reader, d.refobjid AS source
  FROM pg_rewrite r
  JOIN pg_depend d ON d.classid = 'pg_rewrite'::regclass AND d.objid = r.oid AND d.refclassid = 'pg_class'::regclass AND d.refobjid <> r.ev_class
  WHERE r.rulename = '_RETURN'
), reached AS (
  SELECT c.oid AS view, c.oid AS source
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE c.relkind = 'm' AND n.nspname = $1
  UNION
  SELECT reached.view, reads.source FROM reached JOIN reads ON reads.reader = reached.source
)
SELECT format('%I.%I', n.nspname, v.relname) AS name
FROM reached
JOIN pg_class v ON v.oid = reached.view
JOIN pg_namespace n ON n.oid = v.relnamespace
JOIN pg_class s ON s.oid = reached.source AND s.relkind = 'm' AND s.relnamespace = v.relnamespace
GROUP BY n.nspname, v.relname
ORDER BY count(*), v.relname`;

/** The result rows of {@link POSTGRESQL_REFRESH_VIEWS_SQL}. */
export const POSTGRESQL_REFRESH_VIEWS_SCHEMA = z.array(
  z.object({ name: z.string() }),
);

/** A materialized view that would not refresh, after the rows were written. */
export class PostgresqlRefreshError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlRefreshError.name;
  }
}

/** Message: the view that failed, and why. */
export const refreshFailedMessage = (view: string, detail: string): string =>
  `Could not refresh the materialized view ${view}; the synced rows stay: ${detail}`;
