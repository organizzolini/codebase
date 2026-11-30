import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  startFixtureDatabase,
} from "../../../../../testing/fixture-persistence";

import { PostgresMergeError } from "./postgresql-merge.constants";
import { PostgresqlMergeService } from "./postgresql-merge.service";

import type { FixtureDatabase } from "../../../../../testing/fixture-persistence";
import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeResult } from "./postgresql-merge.types";

const WIDGET_ONE = "019a0000-0000-7000-8000-000000000001";
const WIDGET_TWO = "019a0000-0000-7000-8000-000000000002";
const PART_ONE = "019a0000-0000-7000-8000-0000000000a1";

/** The connection a service call takes, from a fixture database's. */
function connectionOf({ connection }: FixtureDatabase): PostgresUriConnection {
  const { database, host, password, port, username } = connection;
  return { database, host, password, port, username };
}

describe(PostgresqlMergeService, () => {
  let source: FixtureDatabase;
  let target: FixtureDatabase;
  const service = new PostgresqlMergeService();

  beforeAll(async () => {
    [source, target] = await Promise.all([
      startFixtureDatabase(),
      startFixtureDatabase(),
    ]);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    for (const database of [source, target]) {
      await database.query("TRUNCATE TABLE fixture.parts, fixture.widgets");
      await database.query("DROP TABLE IF EXISTS fixture.notes, fixture.memos");
    }
  });

  afterAll(async () => {
    await Promise.all([source.close(), target.close()]);
  });

  /** Merges `tables` from the source into the target. */
  async function merge(
    tables: readonly string[],
    dryRun = false,
  ): Promise<PostgresMergeResult[]> {
    return service.merge({
      dryRun,
      source: connectionOf(source),
      tables,
      target: connectionOf(target),
    });
  }

  /** The target's widgets as `id: display_name`. */
  async function targetWidgets(): Promise<Record<string, string>> {
    const rows = await target.query<{ display_name: string; id: string }>(
      "SELECT id, display_name FROM fixture.widgets",
    );
    return Object.fromEntries(rows.map((row) => [row.id, row.display_name]));
  }

  it(
    "inserts new rows, updates changed ones, and deletes nothing",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'new name'), ($2, 'added')",
        [WIDGET_ONE, WIDGET_TWO],
      );
      await target.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'old name'), ('019a0000-0000-7000-8000-000000000003', 'target only')",
        [WIDGET_ONE],
      );

      const results = await merge(["fixture.widgets"]);

      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.widgets", updated: 1 },
      ]);
      await expect(targetWidgets()).resolves.toStrictEqual({
        "019a0000-0000-7000-8000-000000000003": "target only",
        [WIDGET_ONE]: "new name",
        [WIDGET_TWO]: "added",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "counts a row whose values already match as neither inserted nor updated",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "INSERT INTO fixture.widgets (id, display_name, created_at, updated_at) VALUES ($1, 'same', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z')",
          [WIDGET_ONE],
        );
      }

      const results = await merge(["fixture.widgets"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.widgets", updated: 0 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "keeps values exact, down to the microsecond",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.widgets (id, display_name, created_at) VALUES ($1, $2, '2026-01-01T00:00:00.123456Z')",
        [WIDGET_ONE, String.raw`quote " and \ backslash, 🧪 emoji`],
      );

      await merge(["fixture.widgets"]);

      const rows = await target.query<{ matches: boolean; name: string }>(
        "SELECT created_at = '2026-01-01T00:00:00.123456Z'::timestamptz AS matches, display_name AS name FROM fixture.widgets",
      );

      expect(rows).toStrictEqual([
        { matches: true, name: String.raw`quote " and \ backslash, 🧪 emoji` },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "loads a parent before its children, whatever order the tables are named in",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'parent')",
        [WIDGET_ONE],
      );
      await source.query(
        "INSERT INTO fixture.parts (id, label, widget_id) VALUES ($1, 'child', $2)",
        [PART_ONE, WIDGET_ONE],
      );

      const results = await merge(["fixture.parts", "fixture.widgets"]);

      expect(results.map(({ table }) => table)).toStrictEqual([
        "fixture.widgets",
        "fixture.parts",
      ]);
      await expect(
        target.query("SELECT id FROM fixture.parts"),
      ).resolves.toHaveLength(1);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "reports what would change and writes nothing on a dry run",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'added')",
        [WIDGET_ONE],
      );

      const results = await merge(["fixture.widgets"], true);

      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.widgets", updated: 0 },
      ]);
      await expect(targetWidgets()).resolves.toStrictEqual({});
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "names every table with no primary key",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query("CREATE TABLE fixture.notes (body text)");
        await database.query("CREATE TABLE fixture.memos (body text)");
      }

      await expect(merge(["fixture.notes", "fixture.memos"])).rejects.toThrow(
        /fixture\.notes, fixture\.memos.*they have no primary key/su,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a table with no primary key, naming it, before writing anything",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query("CREATE TABLE fixture.notes (body text)");
      }
      await source.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'added')",
        [WIDGET_ONE],
      );

      await expect(merge(["fixture.widgets", "fixture.notes"])).rejects.toThrow(
        /fixture\.notes.*primary key/su,
      );

      await expect(targetWidgets()).resolves.toStrictEqual({});
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "rolls every table back when one row cannot be merged",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'added')",
        [WIDGET_ONE],
      );
      await source.query(
        "INSERT INTO fixture.parts (id, label) VALUES ($1, 'taken')",
        [PART_ONE],
      );
      // Another id holds the label, which the unique constraint forbids.
      await target.query(
        "INSERT INTO fixture.parts (id, label) VALUES ('019a0000-0000-7000-8000-0000000000a2', 'taken')",
      );

      await expect(merge(["fixture.widgets", "fixture.parts"])).rejects.toThrow(
        PostgresMergeError,
      );

      await expect(targetWidgets()).resolves.toStrictEqual({});
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
