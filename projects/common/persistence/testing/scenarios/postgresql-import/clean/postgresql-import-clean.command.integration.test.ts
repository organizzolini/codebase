import path from "node:path";

import { DataSource } from "typeorm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startPostgresContainer } from "@codebase/persistence/testing";
import { useTemporaryDirectory } from "@codebase/testing";

import { runCliCommandLine } from "../../../command-line-runner";
import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  postgresUri,
} from "../../../fixtures/fixture-persistence";
import { mockStandardInputTerminal } from "../../../mocks";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";

describe("postgresql-import --clean --ddl", () => {
  const setStandardInputTerminal = mockStandardInputTerminal();
  let source: StartedPostgresContainer;
  let target: StartedPostgresContainer;
  let sourceDataSource: DataSource;
  let targetDataSource: DataSource;
  const directory = useTemporaryDirectory("import-clean");
  let dump: string;

  /** Rows of `sql` run against the target. */
  async function rows(sql: string): Promise<unknown[]> {
    const result: unknown[] = await targetDataSource.query(sql);
    return result;
  }

  /** `postgresql-import --clean` of `tables` from the dump. */
  async function runClean(
    tables: readonly string[],
  ): ReturnType<typeof runCliCommandLine> {
    return runCliCommandLine({
      argv: [
        "postgresql-import",
        "--target-uri",
        postgresUri(target.connection),
        ...tables.flatMap((table) => ["--table", table]),
        "--ddl",
        "--data",
        "--clean",
        "--file",
        dump,
      ],
    });
  }

  beforeAll(async () => {
    [source, target] = await Promise.all([
      startPostgresContainer({ migrations: [], project: "fixture" }),
      startPostgresContainer({ migrations: [], project: "fixture" }),
    ]);
    const connect = (container: StartedPostgresContainer): DataSource =>
      new DataSource({
        database: container.connection.database,
        host: container.connection.host,
        password: container.connection.password,
        port: container.connection.port,
        type: "postgres",
        username: container.connection.username,
      });
    sourceDataSource = connect(source);
    targetDataSource = connect(target);
    await Promise.all([
      sourceDataSource.initialize(),
      targetDataSource.initialize(),
    ]);

    await sourceDataSource.query(
      "CREATE SCHEMA archive; CREATE TABLE archive.notes (id serial PRIMARY KEY, body text NOT NULL UNIQUE); INSERT INTO archive.notes (body) VALUES ('first'), ('second'); CREATE TABLE archive.other (id serial PRIMARY KEY); CREATE TABLE archive.refs (id serial PRIMARY KEY, note_id integer REFERENCES archive.notes (id))",
    );
    dump = path.join(directory(), "notes.dump");
    const exported = await runCliCommandLine({
      argv: [
        "postgresql-export",
        "--source-uri",
        postgresUri(source.connection),
        "--table",
        "archive.notes",
        "--data",
        "--ddl",
        "--file",
        dump,
      ],
    });
    if (exported.exitCode !== 0) throw new Error(exported.stderr);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    setStandardInputTerminal(false);
    // The target's notes differs from the dump's: another shape, other rows.
    await targetDataSource.query(
      "DROP SCHEMA IF EXISTS archive CASCADE; CREATE SCHEMA archive; CREATE TABLE archive.notes (id serial PRIMARY KEY, stale text); INSERT INTO archive.notes (stale) VALUES ('old'); CREATE TABLE archive.other (id serial PRIMARY KEY, kept text); INSERT INTO archive.other (kept) VALUES ('mine')",
    );
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await Promise.all([sourceDataSource.destroy(), targetDataSource.destroy()]);
    await Promise.all([source.stop(), target.stop()]);
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  it(
    "replaces the selected table with the dump's, without asking when there is no terminal, and leaves an unselected table alone",
    async () => {
      expect.hasAssertions();

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(0);
      await expect(
        rows("SELECT id, body FROM archive.notes ORDER BY id"),
      ).resolves.toStrictEqual([
        { body: "first", id: 1 },
        { body: "second", id: 2 },
      ]);
      await expect(
        rows("SELECT kept FROM archive.other"),
      ).resolves.toStrictEqual([{ kept: "mine" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "imports nothing when the target lacks the selected table, which DuckLake's event triggers refuse",
    async () => {
      expect.hasAssertions();

      await targetDataSource.query("DROP TABLE archive.notes");

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("Nothing was imported");
      await expect(
        rows("SELECT to_regclass('archive.notes') AS notes"),
      ).resolves.toStrictEqual([{ notes: null }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "is rolled back whole when the drop is refused",
    async () => {
      expect.hasAssertions();

      // refs is not selected, so dropping notes without CASCADE must fail.
      await targetDataSource.query(
        "CREATE TABLE archive.refs (id serial PRIMARY KEY, note_id integer REFERENCES archive.notes (id))",
      );

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("Nothing was imported");
      await expect(
        rows("SELECT stale FROM archive.notes"),
      ).resolves.toStrictEqual([{ stale: "old" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
