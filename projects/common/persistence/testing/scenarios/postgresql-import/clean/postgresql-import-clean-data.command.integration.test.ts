import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../../fixtures/fixture-persistence";
import { startImportTarget, tableOptions } from "../import-target";

import type { ImportTarget } from "../import-target";

describe("postgresql-import --clean --data", () => {
  const directory = useTemporaryDirectory("import-clean-data");
  let target: ImportTarget;

  beforeAll(async () => {
    target = await startImportTarget({
      content: ["--data"],
      dump: path.join(directory(), "archive.dump"),
      sourceSql:
        "CREATE SCHEMA archive; CREATE TABLE archive.notes (id integer PRIMARY KEY, body text NOT NULL); INSERT INTO archive.notes VALUES (1, 'first'), (2, 'second'); CREATE TABLE archive.refs (id integer PRIMARY KEY, note_id integer REFERENCES archive.notes (id)); INSERT INTO archive.refs VALUES (10, 2)",
      tables: ["archive.notes", "archive.refs"],
    });
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    // The target holds other rows in the same shape, and a table not dumped.
    await target.rows(
      "DROP SCHEMA IF EXISTS archive CASCADE; CREATE SCHEMA archive; CREATE TABLE archive.notes (id integer PRIMARY KEY, body text NOT NULL); INSERT INTO archive.notes VALUES (1, 'old'), (3, 'stale'); CREATE TABLE archive.refs (id integer PRIMARY KEY, note_id integer REFERENCES archive.notes (id)); INSERT INTO archive.refs VALUES (20, 1); CREATE TABLE archive.other (id integer PRIMARY KEY, kept text); INSERT INTO archive.other VALUES (1, 'mine')",
    );
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await target.close();
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  /** `postgresql-import --clean` of `tables` from the dump. */
  async function runClean(
    tables: readonly string[],
  ): ReturnType<ImportTarget["runImport"]> {
    return target.runImport([...tableOptions(tables), "--data", "--clean"]);
  }

  it(
    "empties the selected tables and refills them from the dump, leaving an unselected table alone",
    async () => {
      expect.hasAssertions();

      const result = await runClean(["archive.notes", "archive.refs"]);

      expect(result.exitCode).toBe(0);
      await expect(
        target.rows("SELECT id, body FROM archive.notes ORDER BY id"),
      ).resolves.toStrictEqual([
        { body: "first", id: 1 },
        { body: "second", id: 2 },
      ]);
      await expect(
        target.rows("SELECT id, note_id FROM archive.refs"),
      ).resolves.toStrictEqual([{ id: 10, note_id: 2 }]);
      await expect(
        target.rows("SELECT kept FROM archive.other"),
      ).resolves.toStrictEqual([{ kept: "mine" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses, naming the unselected table to add, and truncates nothing",
    async () => {
      expect.hasAssertions();

      const result = await runClean(["archive.notes"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("--table archive.refs");
      expect(result.stderr).toContain("Nothing was truncated");
      expect(result.stderr).not.toContain(target.password);
      await expect(
        target.rows("SELECT id FROM archive.notes ORDER BY id"),
      ).resolves.toStrictEqual([{ id: 1 }, { id: 3 }]);
      await expect(
        target.rows("SELECT id FROM archive.refs"),
      ).resolves.toStrictEqual([{ id: 20 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "says the tables may be empty when the restore fails after the truncate",
    async () => {
      expect.hasAssertions();

      // The dump's rows break a rule only the target has.
      await target.rows(
        "ALTER TABLE archive.notes ADD CONSTRAINT notes_not_first CHECK (body <> 'first')",
      );

      const result = await runClean(["archive.notes", "archive.refs"]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("may now be empty");
      expect(result.stderr).toContain("same file");
      expect(result.stderr).not.toContain(target.password);
      await expect(
        target.rows("SELECT count(*)::int AS count FROM archive.notes"),
      ).resolves.toStrictEqual([{ count: 0 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
