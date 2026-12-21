// 🏷️ Types

import type {
  PostgresConnection,
  PostgresDataSourceSettings,
} from "../../src/modules/postgresql/postgresql.types";

/** What `startPostgresContainer` is given. */
export interface PostgresContainerOptions {
  /**
   * Gives the database DuckLake, as an opted-in project's Compose database gets it:
   * pg_duckdb and pg_ducklake, the `ducklake_superuser` grant, and pg_cron. Off by
   * default, since those extensions break `postgresql-import --clean` for a missing table.
   */
  readonly analytical?: boolean;

  /** Extensions created in the project's schema as admin, such as `vector`. */
  readonly extensions?: readonly string[];

  /** The project's real migrations, which build its schema. */
  readonly migrations: PostgresDataSourceSettings["migrations"];

  /** Names the `<project>_testing` database, the `<project>` schema, and the `<project>_username` role. */
  readonly project: string;
}

/** A running test container, migrated and ready to connect to. */
export interface StartedPostgresContainer {
  /**
   * The container's admin login on the cron database, from `cron.database_name`,
   * where pg_cron keeps its jobs. Only it may schedule a job for another role, such as the project's.
   */
  readonly admin: Omit<PostgresConnection, "schema">;

  /** The project's own connection: its role, its `_testing` database, and its schema. */
  readonly connection: PostgresConnection;

  /**
   * The same connection as the project's `<PROJECT>_POSTGRES_*` variables,
   * for stubbing into the environment a `PostgresqlModule` reads.
   */
  readonly environment: Readonly<Record<string, string>>;

  /** Stops and removes the container. */
  readonly stop: () => Promise<void>;
}
