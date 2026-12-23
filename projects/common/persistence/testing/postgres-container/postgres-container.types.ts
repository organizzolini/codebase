// 🏷️ Types

import type {
  PostgresConnection,
  PostgresDataSourceSettings,
} from "../../src/modules/postgresql/postgresql.types";

/** What `startPostgresContainer` is given. */
export interface PostgresContainerOptions {
  /**
   * Adds DuckLake, pg_cron, and their role grants. Off by default, since they
   * break `postgresql-import --clean` for a missing table.
   */
  readonly analytical?: boolean;

  /** Extensions created in the project's schema as admin, such as `vector`. */
  readonly extensions?: readonly string[];

  /** Caps the container's memory, with no swap, as a pod's limit does. */
  readonly memoryBytes?: number;

  /** The project's real migrations, which build its schema. */
  readonly migrations: PostgresDataSourceSettings["migrations"];

  /** Names the `<project>_testing` database, the `<project>` schema, and the `<project>_username` role. */
  readonly project: string;
}

/** A running test container, migrated and ready to connect to. */
export interface StartedPostgresContainer {
  /**
   * Admin login on the cron database. Only it may schedule a pg_cron job for
   * another role.
   */
  readonly admin: Omit<PostgresConnection, "schema">;

  /** The project's own connection: its role, its `_testing` database, and its schema. */
  readonly connection: PostgresConnection;

  /**
   * The same connection as the project's `<PROJECT>_POSTGRES_*` variables,
   * for stubbing into the environment a `PostgresqlModule` reads.
   */
  readonly environment: Readonly<Record<string, string>>;

  /** Docker's id of the container. */
  readonly id: string;

  /** Stops and removes the container. */
  readonly stop: () => Promise<void>;
}
