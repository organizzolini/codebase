// 🏷️ Types

import type {
  PostgresConnection,
  PostgresDataSourceSettings,
} from "../../src/modules/postgresql/postgresql.types";

/** What `startPostgresContainer` is given. */
export interface PostgresContainerOptions {
  /**
   * Absolute path of a Dockerfile to build, once per process, from each of `images` in
   * order as its `BASE_IMAGE` build argument; the first base that builds is started.
   */
  readonly dockerfile?: string;

  /** Extensions created in the project's schema as admin, such as `vector`. */
  readonly extensions?: readonly string[];

  /** The images tried, in order: pulled, or the bases a `dockerfile` builds on; mainly for a private mirror. */
  readonly images?: readonly string[];

  /** The project's real migrations, which build its schema. */
  readonly migrations: PostgresDataSourceSettings["migrations"];

  /** Names the `<project>_testing` database, the `<project>` schema, and the `<project>_username` role. */
  readonly project: string;
}

/** A running test container, migrated and ready to connect to. */
export interface StartedPostgresContainer {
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
