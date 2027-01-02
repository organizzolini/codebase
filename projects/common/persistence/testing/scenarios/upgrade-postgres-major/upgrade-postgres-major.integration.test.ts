import { execFileSync } from "node:child_process";
import path from "node:path";

import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { postgresDataSourceOptions } from "../../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../fixtures/fixture-persistence";
import { startPostgresContainer } from "../../postgres-container/postgres-container.utilities";

import type { StartedPostgresContainer } from "../../postgres-container/postgres-container.types";

// 🔐 Private Constants

/** The SQL `upgrade-postgres-major.sh` runs in each database. */
const SQL_DIRECTORY = path.resolve(
  import.meta.dirname,
  "../../../scripts/upgrade-postgres-major",
);

/** The table's columns, sort keys, and partitions, as DuckLake's catalog holds them. */
const LAYOUT = `
  SELECT
    (SELECT string_agg(attname || ' ' || format_type(atttypid, atttypmod), ', ' ORDER BY attnum)
       FROM pg_attribute WHERE attrelid = 'fixture.events'::regclass AND attnum > 0) AS columns,
    (SELECT string_agg(expression || ' ' || sort_direction || ' ' || null_order, ', ' ORDER BY sort_key_index)
       FROM ducklake.ducklake_sort_expression) AS sort,
    (SELECT string_agg(transform || ' ' || column_id, ', ' ORDER BY partition_key_index)
       FROM ducklake.ducklake_partition_column) AS partitions,
    (SELECT string_agg(key || ' ' || value, ', ' ORDER BY key)
       FROM ducklake.ducklake_metadata WHERE key LIKE 'parquet%') AS options,
    (SELECT pg_get_userbyid(relowner) FROM pg_class WHERE oid = 'fixture.events'::regclass) AS owner`;

// 🧪 Tests

describe("upgrade-postgres-major", () => {
  let admin: DataSource;
  let container: StartedPostgresContainer;

  /** Runs one of the script's files as the superuser, as the script does. */
  function runSql(file: string): void {
    const { host, password, port, username } = container.admin;
    execFileSync(
      "psql",
      [
        "-X",
        "-q",
        "-v",
        "ON_ERROR_STOP=1",
        "-f",
        path.join(SQL_DIRECTORY, file),
      ],
      {
        env: {
          ...process.env,
          PGDATABASE: container.connection.database,
          PGHOST: host,
          PGPASSWORD: password,
          PGPORT: String(port),
          PGUSER: username,
        },
        stdio: "pipe",
      },
    );
  }

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    admin = new DataSource(
      postgresDataSourceOptions(
        {
          ...container.connection,
          password: container.admin.password,
          username: container.admin.username,
        },
        { entities: [], migrations: [] },
      ),
    );
    await admin.initialize();
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await admin.destroy();
    await container.stop();
  });

  it(
    "drops the DuckLake tables and builds the same ones again, even after a failed run",
    async () => {
      for (const statement of [
        "CALL ducklake.set_option('parquet_version', 2)",
        "SET ROLE fixture_username",
        'CREATE TABLE fixture.events (id integer, "start" timestamptz, name text) USING ducklake',
        "CALL ducklake.set_partition('fixture.events'::regclass, 'year(\"start\")')",
        "CALL ducklake.set_sort('fixture.events'::regclass, '\"start\" ASC NULLS LAST', 'id DESC NULLS FIRST')",
        "CREATE TABLE fixture.ingest_changes (id bigint GENERATED ALWAYS AS IDENTITY, at timestamptz DEFAULT now())",
        "RESET ROLE",
      ]) {
        await admin.query(statement);
      }
      const before = await admin.query<unknown[]>(LAYOUT);

      runSql("prepare.sql");
      runSql("prepare.sql");

      const extensions = await admin.query<unknown[]>(
        "SELECT extname FROM pg_extension WHERE extname IN ('pg_duckdb', 'pg_ducklake')",
      );
      expect(extensions).toStrictEqual([]);

      await admin.query(
        "INSERT INTO major_upgrade.statements (role, statement) VALUES (session_user, 'SELECT 1 / 0')",
      );
      expect(() => {
        runSql("rebuild.sql");
      }).toThrow("division by zero");
      await admin.query(
        "DELETE FROM major_upgrade.statements WHERE statement = 'SELECT 1 / 0'",
      );
      runSql("rebuild.sql");

      await expect(admin.query<unknown[]>(LAYOUT)).resolves.toStrictEqual(
        before,
      );
      const [left] = await admin.query<{ changed: boolean; schema: null }[]>(
        "SELECT to_regclass('major_upgrade.statements') AS schema, EXISTS (SELECT FROM fixture.ingest_changes) AS changed",
      );
      expect(left).toStrictEqual({ changed: true, schema: null });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
