import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AnalyticalIngestService } from "../../../../src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service";
import { postgresDataSourceOptions } from "../../../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import {
  pauseCronJob,
  startPostgresContainer,
} from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";
import { runCliCommandLine } from "../../../command-line-runner";
import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../../fixtures/fixture-persistence";

import type { StartedPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.types";
import type { LoggerService } from "@codebase/observability";
import type { MigrationInterface, QueryRunner } from "typeorm";

// 🔐 Private Constants

/** pg_cron's job for the fixture's schema, named for its database and schema. */
const JOB = "ingest_analytical_data/fixture_testing/fixture";

/** The service the fixture's migrations install through. */
const ANALYTICAL_INGEST = new AnalyticalIngestService(
  createMock<LoggerService>(),
);

// 🧩 Helpers

/** A project migration as caelundas-db's: source tables, the ingest, then the lake. */
class FixtureIngestMigration1700000000000 implements MigrationInterface {
  public async down(queryRunner: QueryRunner): Promise<void> {
    await ANALYTICAL_INGEST.uninstall(queryRunner, "fixture");
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE fixture.widgets (id integer PRIMARY KEY, name text NOT NULL);
       CREATE TABLE fixture.parts (id integer PRIMARY KEY, widget_id integer NOT NULL, label text NOT NULL);
       CREATE TABLE fixture.notes (id integer PRIMARY KEY, body text NOT NULL);
       INSERT INTO fixture.widgets VALUES (1, 'first'), (2, 'second'), (3, 'third');
       INSERT INTO fixture.parts VALUES (1, 1, 'a'), (2, 2, 'b');
       INSERT INTO fixture.notes VALUES (1, 'not ingested: no analytical twin')`,
    );
    await ANALYTICAL_INGEST.install(queryRunner, "fixture", [
      "widgets",
      "parts",
    ]);
    await queryRunner.query(
      `CREATE TABLE fixture_analytical.widgets (id integer, name text) USING ducklake;
       CREATE TABLE fixture_analytical.parts (id integer, widget_id integer, label text) USING ducklake`,
    );
  }
}

// 🧪 Tests

describe("ingest-analytical-data", () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;

  /** Rows in each analytical table of the fixture. */
  async function analyticalCounts(): Promise<{
    parts: number;
    widgets: number;
  }> {
    const [counts] = await owner.query<{ parts: number; widgets: number }[]>(
      `SELECT (SELECT count(*)::int FROM fixture_analytical.widgets) AS widgets,
              (SELECT count(*)::int FROM fixture_analytical.parts) AS parts`,
    );
    if (counts === undefined) throw new Error("no counts");
    return counts;
  }

  /** `ingest-analytical-data` against the fixture's local database. */
  async function runIngest(
    ...extra: readonly string[]
  ): ReturnType<typeof runCliCommandLine> {
    return runCliCommandLine({
      argv: [
        "ingest-analytical-data",
        "--project",
        "fixture",
        "--environment",
        "local",
        "--schema",
        "fixture",
        ...extra,
      ],
      env: container.environment,
    });
  }

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [FixtureIngestMigration1700000000000],
      project: "fixture",
    });
    owner = new DataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [],
      }),
    );
    await owner.initialize();
    // So pg_cron's own minute does not copy rows during these tests.
    await pauseCronJob(container.admin, JOB);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await owner.destroy();
    await container.stop();
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  it(
    "--dry-run prints each table's row count and writes nothing",
    async () => {
      expect.hasAssertions();

      const before = await analyticalCounts();
      const result = await runIngest("--dry-run");

      expect(result.stderr).toBe("");
      expect(result.exitCode).toBe(0);
      expect(result.logs.join("\n")).toContain(
        "Previewing widgets: 3 rows to copy",
      );
      expect(result.logs.join("\n")).toContain(
        "Previewing parts: 2 rows to copy",
      );
      expect(result.logs.join("\n")).toContain("nothing was written");
      await expect(analyticalCounts()).resolves.toStrictEqual(before);
      expect(before).toStrictEqual({ parts: 0, widgets: 0 });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "--table copies only the named table",
    async () => {
      expect.hasAssertions();

      const result = await runIngest("--table", "widgets");

      expect(result.exitCode).toBe(0);
      await expect(analyticalCounts()).resolves.toStrictEqual({
        parts: 0,
        widgets: 3,
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a table with no analytical twin before writing anything",
    async () => {
      expect.hasAssertions();

      const result = await runIngest("--table", "nope");

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("nope is not a table in fixture");
      await expect(analyticalCounts()).resolves.toStrictEqual({
        parts: 0,
        widgets: 3,
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a table that has no analytical twin before writing anything",
    async () => {
      expect.hasAssertions();

      const result = await runIngest("--table", "notes");

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(
        "notes has no analytical table in fixture_analytical",
      );
      await expect(analyticalCounts()).resolves.toStrictEqual({
        parts: 0,
        widgets: 3,
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a schema with no analytical tables",
    async () => {
      expect.hasAssertions();

      const result = await runCliCommandLine({
        argv: [
          "ingest-analytical-data",
          "--project",
          "fixture",
          "--environment",
          "local",
          "--schema",
          "missing",
        ],
        env: container.environment,
      });

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(
        "missing_analytical holds no table that missing also has",
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies every table with an analytical twin by default, from one transaction",
    async () => {
      expect.hasAssertions();

      const result = await runIngest();

      expect(result.exitCode).toBe(0);
      expect(result.logs.join("\n")).toContain("Ingesting 2 tables");
      expect(result.logs.join("\n")).toContain(
        "Ingested local fixture_testing",
      );
      await expect(analyticalCounts()).resolves.toStrictEqual({
        parts: 2,
        widgets: 3,
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "--replace rebuilds the tables and keeps every row",
    async () => {
      expect.hasAssertions();

      const result = await runIngest("--replace");

      expect(result.exitCode).toBe(0);
      expect(result.logs.join("\n")).toContain("Rebuilding 2 tables");
      await expect(analyticalCounts()).resolves.toStrictEqual({
        parts: 2,
        widgets: 3,
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
