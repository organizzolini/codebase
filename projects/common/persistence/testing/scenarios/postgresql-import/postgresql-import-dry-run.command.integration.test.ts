import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../fixtures/fixture-persistence";

import { startImportTarget, tableOptions } from "./import-target";

import type { ImportTarget } from "./import-target";

const PASSWORD = "hunter2-secret";

/** Nothing listens on port 1, so any connection attempt would fail loudly. */
const UNREACHABLE_TARGET_URI = `postgresql://fixture_username:${PASSWORD}@127.0.0.1:1/fixture_development`;

describe("postgresql-import --dry-run", () => {
  const directory = useTemporaryDirectory("import-dry-run");
  let dump: string;
  let target: ImportTarget;

  /** `postgresql-import --dry-run` of `archive.notes` with `argv`, into `targetUri`. */
  async function runDryRun(
    argv: readonly string[],
    targetUri?: string,
  ): ReturnType<ImportTarget["runImport"]> {
    return target.runImport(
      [...tableOptions(["archive.notes"]), "--dry-run", ...argv],
      targetUri,
    );
  }

  beforeAll(async () => {
    dump = path.join(directory(), "notes.dump");
    target = await startImportTarget({
      content: ["--data"],
      dump,
      sourceSql:
        "CREATE SCHEMA archive; CREATE TABLE archive.notes (id serial PRIMARY KEY, body text NOT NULL); INSERT INTO archive.notes (body) VALUES ('first'), ('second')",
      tables: ["archive.notes"],
    });
    await target.rows(
      "CREATE SCHEMA archive; CREATE TABLE archive.notes (id serial PRIMARY KEY, body text NOT NULL); INSERT INTO archive.notes (body) VALUES ('old')",
    );
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await target.close();
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  it(
    "prints the plan and leaves the target unchanged, even with --clean",
    async () => {
      expect.hasAssertions();

      const result = await runDryRun(["--data", "--clean"]);

      const output = result.logs.join("\n");

      expect(result.exitCode).toBe(0);
      expect(output).toContain("Found data of archive.notes in the dump");
      expect(output).toContain(
        "Planning to truncate archive.notes for --clean with --data",
      );
      expect(output).not.toContain(target.password);
      await expect(
        target.rows("SELECT body FROM archive.notes ORDER BY id"),
      ).resolves.toStrictEqual([{ body: "old" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "prints the plan for an unreachable target, connecting to nothing",
    async () => {
      const result = await runDryRun(["--data"], UNREACHABLE_TARGET_URI);

      const output = result.logs.join("\n");

      expect(result.exitCode).toBe(0);
      expect(output).toContain('database "fixture_development" on 127.0.0.1');
      expect(output).toContain(dump);
      expect(`${output}${result.stderr}`).not.toContain(PASSWORD);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fails a selection missing from the dump",
    async () => {
      const result = await runDryRun(["--ddl"], UNREACHABLE_TARGET_URI);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(
        `${dump} holds no table definitions for archive.notes`,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
