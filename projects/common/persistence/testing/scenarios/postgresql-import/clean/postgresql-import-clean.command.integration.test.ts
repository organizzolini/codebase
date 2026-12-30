import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../../fixtures/fixture-persistence";
import { mockStandardInputTerminal } from "../../../mocks";
import { startImportTarget, tableOptions } from "../import-target";

import type { ImportTarget } from "../import-target";

describe("postgresql-import --clean --ddl", () => {
  const setStandardInputTerminal = mockStandardInputTerminal();
  const directory = useTemporaryDirectory("import-clean");
  let target: ImportTarget;

  beforeAll(async () => {
    target = await startImportTarget({
      content: ["--data", "--ddl"],
      dump: path.join(directory(), "notes.dump"),
      sourceSql:
        "CREATE SCHEMA archive; CREATE TABLE archive.notes (id serial PRIMARY KEY, body text NOT NULL UNIQUE); INSERT INTO archive.notes (body) VALUES ('first'), ('second'); CREATE TABLE archive.other (id serial PRIMARY KEY); CREATE TABLE archive.refs (id serial PRIMARY KEY, note_id integer REFERENCES archive.notes (id))",
      tables: ["archive.notes"],
    });
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    setStandardInputTerminal(false);
    // The target's notes differs from the dump's: another shape, other rows.
    await target.rows(
      "DROP SCHEMA IF EXISTS archive CASCADE; CREATE SCHEMA archive; CREATE TABLE archive.notes (id serial PRIMARY KEY, stale text); INSERT INTO archive.notes (stale) VALUES ('old'); CREATE TABLE archive.other (id serial PRIMARY KEY, kept text); INSERT INTO archive.other (kept) VALUES ('mine')",
    );
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await target.close();
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  /** `postgresql-import --clean` of `tables` from the dump. */
  async function runClean(
    tables: readonly string[],
  ): ReturnType<ImportTarget["runImport"]> {
    return target.runImport([
      ...tableOptions(tables),
      "--ddl",
      "--data",
      "--clean",
    ]);
  }

  it(
    "replaces the selected table with the dump's, without asking when there is no terminal, and leaves an unselected table alone",
    async () => {
      expect.hasAssertions();

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(0);
      await expect(
        target.rows("SELECT id, body FROM archive.notes ORDER BY id"),
      ).resolves.toStrictEqual([
        { body: "first", id: 1 },
        { body: "second", id: 2 },
      ]);
      await expect(
        target.rows("SELECT kept FROM archive.other"),
      ).resolves.toStrictEqual([{ kept: "mine" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "imports nothing when the target lacks the selected table, which DuckLake's event triggers refuse",
    async () => {
      expect.hasAssertions();

      await target.rows("DROP TABLE archive.notes");

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("Nothing was imported");
      await expect(
        target.rows("SELECT to_regclass('archive.notes') AS notes"),
      ).resolves.toStrictEqual([{ notes: null }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "is rolled back whole when the drop is refused",
    async () => {
      expect.hasAssertions();

      // refs is not selected, so dropping notes without CASCADE must fail.
      await target.rows(
        "CREATE TABLE archive.refs (id serial PRIMARY KEY, note_id integer REFERENCES archive.notes (id))",
      );

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("Nothing was imported");
      await expect(
        target.rows("SELECT stale FROM archive.notes"),
      ).resolves.toStrictEqual([{ stale: "old" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
