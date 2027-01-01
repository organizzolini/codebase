// 🏷️ Types

/** What a `PostgresClientError` is built from. */
export interface PostgresClientFailure {
  /** The process's exit code, or the spawn error's code when it never ran. */
  readonly code: number | string | undefined;

  /** The tool's own error text, credentials already masked. */
  readonly detail: string;

  /** The tool that failed. */
  readonly tool: PostgresClientTool;
}

/** What a client tool printed, once it exited successfully. */
export interface PostgresClientOutput {
  readonly stderr: string;
  readonly stdout: string;
}

/** One run of a client tool. */
export interface PostgresClientRun {
  readonly args: readonly string[];

  /** The database it connects to, if any. */
  readonly connection?: PostgresUriConnection;
  readonly tool: PostgresClientTool;
}

/** A PostgreSQL client binary this module runs. */
export type PostgresClientTool = "pg_dump" | "pg_restore" | "psql";

/** Table parts to move; at least one must be true. */
export interface PostgresContent {
  /** Move the tables' rows. */
  readonly data: boolean;

  /** Move the tables' definitions, their DDL. */
  readonly ddl: boolean;
}

/** A dump's table-of-contents entry, as `pg_restore --list` prints it. */
export interface PostgresDumpEntry {
  /** The ids of the entries it depends on, some possibly not in the dump. */
  readonly dependencies: readonly number[];

  /** The dump id `pg_restore --use-list` selects it by. */
  readonly id: number;

  /**
   * `table` for a table's definition, `data` for its rows, `header` for
   * the session settings every restore needs, and `other` for the rest.
   */
  readonly kind: PostgresDumpEntryKind;

  /** The schema-qualified table, for a `table` or `data` entry. */
  readonly table?: string;
}

/** What a dump entry holds; see `PostgresDumpEntry.kind`. */
export type PostgresDumpEntryKind = "data" | "header" | "other" | "table";

/**
 * What `PostgresqlUtilitiesService.dump` is given.
 */
export interface PostgresDumpOptions {
  /** The database to dump from. */
  readonly connection: PostgresUriConnection;

  /** Whether to dump rows, definitions, or both. */
  readonly content: PostgresContent;

  /** The custom-format dump file to write, relative to the working directory. */
  readonly file: string;

  /** Schema-qualified table names; see `qualifyTableNames`. */
  readonly tables: readonly string[];
}

/** What `PostgresqlUtilitiesService.listTables` is given. */
export interface PostgresListTablesOptions {
  /** The database to list from. */
  readonly connection: PostgresUriConnection;

  /** The schema whose tables to list. */
  readonly schema: string;
}

/** Runs one parameterized SQL statement and resolves its rows. */
export type PostgresQuery = (
  sql: string,
  parameters?: readonly unknown[],
) => Promise<unknown[]>;

/** A view that reads a table being replaced. */
export interface PostgresReadingView {
  /** The statement that drops it, without cascading. */
  readonly drop: string;

  /** Schema-qualified, and quoted where its name needs it. */
  readonly name: string;
}

/**
 * What `PostgresqlUtilitiesService.restore` is given.
 */
export interface PostgresRestoreOptions {
  /**
   * Drop each selected table, with `IF EXISTS`, before recreating it.
   * Applies only when `content.ddl`: `pg_restore` refuses its clean
   * option with a data-only restore.
   */
  readonly clean?: boolean;

  /** The database to restore into. */
  readonly connection: PostgresUriConnection;

  /** Whether to restore rows, definitions, or both. */
  readonly content: PostgresContent;

  /** The dump's table of contents, from `PostgresqlUtilitiesService.list`. */
  readonly contents: readonly PostgresDumpEntry[];

  /** The dump file or directory to restore from. */
  readonly file: string;

  /** Schema-qualified table names; see `qualifyTableNames`. */
  readonly tables: readonly string[];
}

/**
 * What `PostgresqlUtilitiesService.truncate` is given.
 */
export interface PostgresTruncateOptions {
  /** The database whose tables to empty. */
  readonly connection: PostgresUriConnection;

  /** Schema-qualified table names; see `qualifyTableNames`. */
  readonly tables: readonly string[];
}

/** Client tool connection, passed as `PG*` variables, never argv. */
export interface PostgresUriConnection {
  /** The database the URI's path names. */
  readonly database: string;

  /** The server's host name or address. */
  readonly host: string;

  /** The decoded password, or `""` when the URI carries none. */
  readonly password: string;

  /** The server's port; 5432 when the URI names none. */
  readonly port: number;

  /** The TLS mode of a client tool; libpq's own default when absent. */
  readonly sslMode?: "disable";

  /** The decoded role name. */
  readonly username: string;
}
