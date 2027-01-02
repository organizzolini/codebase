import { DataSource } from "typeorm";

import { startPostgresContainer } from "../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";

import { CreateWidgets1767225600000 } from "./migrations/1767225600000-create-widgets";
import { CreateParts1767225600001 } from "./migrations/1767225600001-create-parts";

import type { PostgresUriConnection } from "../../src/modules/postgresql-utilities/postgresql-utilities.types";
import type { StartedPostgresContainer } from "../../src/modules/postgresql/modules/postgresql-container/postgresql-container.types";
import type { PostgresConnection } from "../../src/modules/postgresql/postgresql.types";

/** Throwaway Postgres 18 holding `fixture`'s `widgets` and child `parts`. */
export interface FixtureDatabase {
  /** The container's admin login, for what the fixture role may not do. */
  readonly admin: StartedPostgresContainer["admin"];

  /** Closes the connection and stops the container. Safe to call once per start. */
  readonly close: () => Promise<void>;

  /** The fixture role's connection: its role, database, and schema. */
  readonly connection: PostgresConnection;

  /**
   * Runs SQL as the fixture role with `search_path` set to its schema, so
   * an unqualified table name resolves to `fixture.<table>`. Resolves the
   * rows.
   */
  readonly query: <Row extends object = Record<string, unknown>>(
    sql: string,
    values?: readonly unknown[],
  ) => Promise<Row[]>;

  /** A `postgresql://` URI with the role's password, for a `--*-uri` option. */
  readonly uri: string;
}

/** Container test timeout; CI runners run several times slower. */
export const INTEGRATION_TEST_TIMEOUT_MILLISECONDS = 60_000;

/** Starting Postgres and running the migrations takes longer than a test. */
export const FIXTURE_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The local database a project's default variables describe. */
export const DEFAULT_LOCAL_CONNECTION: PostgresConnection = {
  database: "fixture_development",
  host: "localhost",
  password: "fixture_password",
  port: 5432,
  schema: "fixture",
  username: "fixture_username",
};

/** An open data source on `connection`, unqualified names resolving in `searchPath`. */
export async function connectDataSource(
  connection: PostgresConnection,
  searchPath?: string,
): Promise<DataSource> {
  return new DataSource({
    ...uriConnection(connection),
    ...(searchPath === undefined
      ? {}
      : { extra: { options: `-c search_path=${searchPath}` } }),
    type: "postgres",
  }).initialize();
}

/** The connection as a URI, its credentials percent-encoded. */
export function postgresUri(connection: PostgresConnection): string {
  const { database, host, password, port, username } = connection;
  return `postgresql://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}:${String(port)}/${encodeURIComponent(database)}`;
}

/**
 * Starts a throwaway Postgres 18 with the `fixture` schema built by running
 * the fixture migrations, so a test seeds and reads real tables.
 */
export async function startFixtureDatabase(): Promise<FixtureDatabase> {
  const container = await startPostgresContainer({
    migrations: [CreateWidgets1767225600000, CreateParts1767225600001],
    project: "fixture",
  });
  const { connection } = container;
  let dataSource: DataSource;

  try {
    dataSource = await connectDataSource(connection, connection.schema);
  } catch (error) {
    await container.stop();
    throw error;
  }

  return {
    admin: container.admin,
    close: async (): Promise<void> => {
      try {
        await dataSource.destroy();
      } finally {
        await container.stop();
      }
    },
    connection,
    query: async <Row extends object = Record<string, unknown>>(
      sql: string,
      values: readonly unknown[] = [],
    ): Promise<Row[]> => {
      const rows: Row[] = await dataSource.query(sql, [...values]);
      return rows;
    },
    uri: postgresUri(connection),
  };
}

/** The connection in the shape a service call or client tool takes. */
export function uriConnection({
  database,
  host,
  password,
  port,
  username,
}: PostgresConnection): PostgresUriConnection {
  return { database, host, password, port, username };
}
