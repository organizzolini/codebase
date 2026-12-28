import { z } from "zod";

import type {
  PostgresClientFailure,
  PostgresClientTool,
} from "./postgresql-utilities.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a masked password reads as in logs and surfaced errors. */
export const MASKED_PASSWORD = "****";

/** The URI schemes libpq accepts. */
export const POSTGRES_URI_PROTOCOLS: readonly string[] = [
  "postgres:",
  "postgresql:",
];

/** Client tool output cap; a dump listing runs to megabytes. */
export const POSTGRES_CLIENT_MAXIMUM_BUFFER_BYTES = 64 * 1024 * 1024;

/** The only major version of the client tools this CLI accepts. */
export const POSTGRES_CLIENT_MAJOR_VERSION = 18;

/** The script that installs the PostgreSQL client tools locally. */
export const POSTGRES_CLIENT_SETUP_SCRIPT =
  "scripts/local/software/database.sh";

/** Reads the major version from a client tool's `--version` output. */
export const POSTGRES_VERSION_PATTERN = /\(PostgreSQL\)\s+(\d+)/u;

/** Every libpq connection variable starts with this. */
export const POSTGRES_ENVIRONMENT_PREFIX = "PG";

/** Matches the password of any `postgres(ql)://user:password@` URI. */
export const POSTGRES_URI_PASSWORD_PATTERN =
  /(postgres(?:ql)?:\/\/[^:/@\s]*:)[^@\s]*@/giu;

/**
 * A PostgreSQL client tool that failed, carrying its own error text with
 * credentials masked.
 */
export class PostgresClientError extends Error {
  constructor({ code, detail, tool }: PostgresClientFailure) {
    super(
      typeof code === "number"
        ? `${tool} failed with exit code ${String(code)}: ${detail}`
        : `${tool} could not be run: ${detail}`,
    );
    this.name = PostgresClientError.name;
    this.code = code;
    this.detail = detail;
    this.tool = tool;
  }
  readonly code: number | string | undefined;
  readonly detail: string;
  readonly tool: PostgresClientTool;
}

/**
 * A PostgreSQL client tool that is missing, cannot be run, or is not major
 * version 18. Every message names the setup script that installs it.
 */
export class PostgresClientToolError extends Error {
  constructor(tool: PostgresClientTool, problem: string) {
    super(
      `${tool} ${problem}. Install the PostgreSQL ${String(POSTGRES_CLIENT_MAJOR_VERSION)} client tools by running ${POSTGRES_CLIENT_SETUP_SCRIPT}.`,
    );
    this.name = PostgresClientToolError.name;
    this.tool = tool;
  }
  readonly tool: PostgresClientTool;
}

/** Error code for truncating a table referenced from elsewhere. */
export const POSTGRES_FEATURE_NOT_SUPPORTED = "0A000";

/** Outside tables with foreign keys into `$1`, schema-qualified and sorted. */
export const POSTGRES_REFERENCING_TABLES_SQL = `SELECT DISTINCT referencing_schema.nspname || '.' || referencing.relname AS "table"
FROM pg_catalog.pg_constraint AS foreign_key
JOIN pg_catalog.pg_class AS referencing ON referencing.oid = foreign_key.conrelid
JOIN pg_catalog.pg_namespace AS referencing_schema ON referencing_schema.oid = referencing.relnamespace
WHERE foreign_key.contype = 'f'
  AND foreign_key.confrelid = ANY ($1::regclass[])
  AND NOT foreign_key.conrelid = ANY ($1::regclass[])
ORDER BY 1`;

/** The rows `POSTGRES_REFERENCING_TABLES_SQL` resolves. */
export const POSTGRES_REFERENCING_TABLES_SCHEMA = z.array(
  z.object({ table: z.string() }),
);

/**
 * The views that read tables `$1`, directly or through another view, quoted,
 * each before what it reads. A view depends on a table through its rewrite rule.
 */
export const POSTGRES_READING_VIEWS_SQL = `WITH RECURSIVE reading AS (
  SELECT to_regclass(name)::oid AS id, 0 AS depth FROM unnest($1::text[]) AS name
  UNION
  SELECT rule.ev_class, reading.depth + 1
  FROM reading
  JOIN pg_catalog.pg_depend AS dependency
    ON dependency.refclassid = 'pg_catalog.pg_class'::regclass
    AND dependency.refobjid = reading.id
    AND dependency.classid = 'pg_catalog.pg_rewrite'::regclass
  JOIN pg_catalog.pg_rewrite AS rule
    ON rule.oid = dependency.objid AND rule.ev_type = '1' AND rule.ev_class <> reading.id
)
SELECT format('%I.%I', namespace.nspname, view.relname) AS name, view.relkind = 'm' AS "isMaterialized"
FROM reading
JOIN pg_catalog.pg_class AS view ON view.oid = reading.id
JOIN pg_catalog.pg_namespace AS namespace ON namespace.oid = view.relnamespace
WHERE NOT EXISTS (SELECT 1 FROM unnest($1::text[]) AS name WHERE to_regclass(name) = view.oid)
GROUP BY namespace.nspname, view.relname, view.relkind
ORDER BY max(reading.depth) DESC, 1`;

/** The rows `POSTGRES_READING_VIEWS_SQL` resolves. */
export const POSTGRES_READING_VIEWS_SCHEMA = z.array(
  z.object({ isMaterialized: z.boolean(), name: z.string() }),
);

/** The `migrations` and `typeorm_metadata` tables, which a sync leaves out. */
export const POSTGRES_SKIPPED_TABLES = ["migrations", "typeorm_metadata"];

/** The base tables of schema `$1`, but the skipped tables `$2`, sorted. */
export const POSTGRES_SCHEMA_TABLES_SQL = `SELECT table_name AS "table"
FROM information_schema.tables
WHERE table_schema = $1 AND table_type = 'BASE TABLE' AND table_name <> ALL ($2::text[])
ORDER BY 1`;

/** The rows `POSTGRES_SCHEMA_TABLES_SQL` resolves. */
export const POSTGRES_SCHEMA_TABLES_SCHEMA = z.array(
  z.object({ table: z.string() }),
);

/**
 * A listing of a schema's tables that could not connect or run, carrying the
 * driver's own error text with credentials masked.
 */
export class PostgresListTablesError extends Error {
  constructor(detail: string) {
    super(`Could not list the tables: ${detail}`);
    this.name = PostgresListTablesError.name;
  }
}

/**
 * A truncate Postgres refused because tables outside it reference the
 * tables inside it. The failed statement truncated nothing.
 */
export class PostgresReferencedTablesError extends Error {
  constructor(referencing: readonly string[]) {
    super(
      `Cannot truncate the selected tables: ${referencing.join(", ")} reference them`,
    );
    this.name = PostgresReferencedTablesError.name;
    this.referencing = referencing;
  }

  /** The schema-qualified tables to add to the truncate, sorted. */
  readonly referencing: readonly string[];
}

/**
 * `--table` names that carry no schema, given without `--schema` to
 * resolve them in. Its message names each one and both ways to fix it.
 */
export class PostgresTableNameError extends Error {
  constructor(tables: readonly string[]) {
    const several = tables.length > 1;
    super(
      `--table ${tables.join(", ")} ${several ? "name" : "names"} no schema: qualify ${several ? "them" : "it"} as schema.table, or pass --schema <name> to resolve unqualified names in that schema`,
    );
    this.name = PostgresTableNameError.name;
  }
}

/** Restored tables whose triggers did not all run, and the SQL that runs them. */
export class PostgresTriggersError extends Error {
  constructor(detail: string, statements: readonly string[]) {
    super(
      `The tables were restored, but running their triggers failed, so copies those triggers maintain are stale: ${detail}. To run them, run in the target: ${statements.join("; ")}`,
    );
    this.name = PostgresTriggersError.name;
  }
}

/**
 * A truncate that could not connect or run, carrying the driver's own
 * error text with credentials masked. The truncate did not take effect.
 */
export class PostgresTruncateError extends Error {
  constructor(detail: string) {
    super(`Truncate failed: ${detail}`);
    this.name = PostgresTruncateError.name;
  }
}

/**
 * A connection URI, given as a command-line option, that could not be
 * used. Its message names the option and never repeats the URI, which may
 * carry a password.
 */
export class PostgresUriError extends Error {
  constructor(option: string, reason: string) {
    super(`${option} ${reason}`);
    this.name = PostgresUriError.name;
  }
}

/** A lookup of the views reading some tables that could not connect or run. */
export class PostgresViewsError extends Error {
  constructor(detail: string) {
    super(`Could not list the views that read the tables: ${detail}`);
    this.name = PostgresViewsError.name;
  }
}

/** Parses a `pg_restore --list` entry: dump id, then its kind. */
export const POSTGRES_DUMP_ENTRY_PATTERN = /^(\d+);\s+\d+\s+\d+\s+(.*)$/u;

/** Reads the ids a `pg_restore --list --verbose` entry depends on. */
export const POSTGRES_DUMP_DEPENDENCIES_PATTERN = /^;\s+depends on:\s*(.*)$/u;

/** The entries every restore runs, which set up the session. */
export const POSTGRES_DUMP_HEADER_PATTERN =
  /^(ENCODING|SEARCHPATH|STDSTRINGS) /u;

/** A table's definition, but not a partition's `TABLE ATTACH`. */
export const POSTGRES_DUMP_TABLE_PATTERN = /^TABLE (?!ATTACH )(.*)$/u;

/** A table's rows. */
export const POSTGRES_DUMP_TABLE_DATA_PATTERN = /^TABLE DATA (.*)$/u;

/** Matches pg_dump's `--strict-names` message for each unmatched `--table`. */
export const POSTGRES_DUMP_MISSING_TABLE_PATTERN =
  /no matching tables were found for pattern "([^"]+)"/gu;
