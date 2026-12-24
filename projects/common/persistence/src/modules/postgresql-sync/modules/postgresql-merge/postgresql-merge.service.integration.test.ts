import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  startFixtureDatabase,
} from "../../../../../testing/fixtures/fixture-persistence";
import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlMergeCatalogService } from "./modules/postgresql-merge-catalog/postgresql-merge-catalog.service";
import { PostgresqlMergeLimitsService } from "./modules/postgresql-merge-limits/postgresql-merge-limits.service";
import { PostgresqlMergeLinksService } from "./modules/postgresql-merge-links/postgresql-merge-links.service";
import { PostgresqlMergeRowsService } from "./modules/postgresql-merge-rows/postgresql-merge-rows.service";
import { PostgresqlMergeSqlService } from "./modules/postgresql-merge-sql/postgresql-merge-sql.service";
import { PostgresMergeError } from "./postgresql-merge.constants";
import { PostgresqlMergeService } from "./postgresql-merge.service";

import type { FixtureDatabase } from "../../../../../testing/fixtures/fixture-persistence";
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
  const sql = new PostgresqlMergeSqlService();
  const service = new PostgresqlMergeService(
    new PostgresqlMergeCatalogService(new PostgresqlTablesService()),
    new PostgresqlCredentialsService(),
    new PostgresqlMergeLimitsService(),
    new PostgresqlMergeLinksService(sql),
    new PostgresqlMergeRowsService(sql),
  );

  beforeAll(async () => {
    [source, target] = await Promise.all([
      startFixtureDatabase(),
      startFixtureDatabase(),
    ]);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    for (const database of [source, target]) {
      await database.query("TRUNCATE TABLE fixture.parts, fixture.widgets");
      await database.query(
        "DROP TABLE IF EXISTS fixture.notes, fixture.memos, fixture.samples, fixture.counters, fixture.items, fixture.slugs",
      );
      await database.query(
        "ALTER TABLE fixture.widgets DROP CONSTRAINT IF EXISTS widgets_natural_key",
      );
      await database.query(
        "ALTER TABLE fixture.widgets DROP COLUMN IF EXISTS extra",
      );
    }
  });

  afterAll(async () => {
    await Promise.all([source.close(), target.close()]);
  });

  /** Merges `tables` from the source into the target. */
  async function merge(
    tables: readonly string[],
    dryRun = false,
    pageRows?: number,
  ): Promise<PostgresMergeResult[]> {
    return service.merge({
      dryRun,
      pageRows,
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
        /Cannot merge fixture\.notes, fixture\.memos: they have no natural key and no primary key to match rows by\./u,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches a row on its natural key, so the target keeps its own id",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "ALTER TABLE fixture.widgets ADD CONSTRAINT widgets_natural_key UNIQUE (display_name)",
        );
      }
      await source.query(
        "INSERT INTO fixture.widgets (id, display_name, created_by) VALUES ($1, 'same', '019a0000-0000-7000-8000-0000000000b1')",
        [WIDGET_ONE],
      );
      await target.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'same')",
        [WIDGET_TWO],
      );

      const results = await merge(["fixture.widgets"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.widgets", updated: 1 },
      ]);
      await expect(
        target.query("SELECT id, created_by FROM fixture.widgets"),
      ).resolves.toStrictEqual([
        { created_by: "019a0000-0000-7000-8000-0000000000b1", id: WIDGET_TWO },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches rows whose natural key holds a NULL",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.items (id uuid PRIMARY KEY DEFAULT uuidv7(), code text, variant text, note text, CONSTRAINT items_natural_key UNIQUE NULLS NOT DISTINCT (code, variant))",
        );
      }
      await source.query(
        "INSERT INTO fixture.items (code, variant, note) VALUES ('a', NULL, 'from source')",
      );
      const [{ id: targetId } = { id: "" }] = await target.query<{
        id: string;
      }>(
        "INSERT INTO fixture.items (code, variant, note) VALUES ('a', NULL, 'from target') RETURNING id",
      );

      const results = await merge(["fixture.items"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.items", updated: 1 },
      ]);
      await expect(
        target.query("SELECT id, note FROM fixture.items"),
      ).resolves.toStrictEqual([{ id: targetId, note: "from source" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "joins a page to the target by hash when its key columns are nullable",
    async () => {
      expect.hasAssertions();

      await target.query(
        "CREATE TABLE fixture.items (id uuid PRIMARY KEY DEFAULT uuidv7(), code text, variant text, CONSTRAINT items_natural_key UNIQUE NULLS NOT DISTINCT (code, variant))",
      );
      await target.query(
        "INSERT INTO fixture.items (code, variant) SELECT n::text, CASE WHEN n % 2 = 0 THEN 'even' END FROM generate_series(1, 5000) AS n",
      );
      await target.query("ANALYZE fixture.items");
      await target.query(
        "CREATE TABLE fixture.memos (source_id uuid PRIMARY KEY, target_id uuid)",
      );
      const details = {
        columns: {
          all: ["id", "code", "variant"],
          matchKey: ["code", "variant"],
          nullable: ["code", "variant"],
          primary: ["id"],
        },
        links: [],
        map: "fixture.memos",
        name: "fixture.items",
        table: "fixture.items",
      };
      const fill =
        sql.fillMapSql(details, sql.translatedRowsSql(details)) ?? "";
      const page = JSON.stringify([
        { code: "1", id: WIDGET_ONE },
        { code: "2", id: WIDGET_TWO, variant: "even" },
        { code: "2", id: PART_ONE },
      ]);
      const plan = await target.query<{ "QUERY PLAN": string }>(
        `EXPLAIN ${fill}`,
        [page],
      );
      await target.query(fill, [page]);

      expect(plan.map((row) => row["QUERY PLAN"]).join("\n")).toMatch(
        /Hash Join/u,
      );
      await expect(
        target.query("SELECT source_id FROM fixture.memos ORDER BY source_id"),
      ).resolves.toStrictEqual([
        { source_id: WIDGET_ONE },
        { source_id: WIDGET_TWO },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a natural key whose index lets NULLs differ, naming the table and index",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.items (id uuid PRIMARY KEY DEFAULT uuidv7(), code text, variant text, CONSTRAINT items_natural_key UNIQUE (code, variant))",
        );
      }

      await expect(merge(["fixture.items"])).rejects.toThrow(
        /fixture\.items.*items_natural_key.*NULLS NOT DISTINCT/su,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    ["partial", "(code) WHERE code <> 'x'"],
    ["expression", "(lower(code))"],
  ])(
    "refuses a %s natural-key index instead of falling back to the primary key",
    async (_shape, definition) => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.items (id uuid PRIMARY KEY DEFAULT uuidv7(), code text NOT NULL)",
        );
        await database.query(
          `CREATE UNIQUE INDEX items_natural_key ON fixture.items ${definition}`,
        );
      }

      await expect(merge(["fixture.items"])).rejects.toThrow(
        /fixture\.items.*items_natural_key/su,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches on the key columns of a natural-key index, not its INCLUDE columns",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.items (id uuid PRIMARY KEY DEFAULT uuidv7(), code text NOT NULL, note text)",
        );
        await database.query(
          "CREATE UNIQUE INDEX items_natural_key ON fixture.items (code) INCLUDE (note)",
        );
      }
      await source.query(
        "INSERT INTO fixture.items (code, note) VALUES ('a', 'from source')",
      );
      await target.query(
        "INSERT INTO fixture.items (code, note) VALUES ('a', 'from target')",
      );

      await expect(merge(["fixture.items"])).resolves.toStrictEqual([
        { inserted: 0, table: "fixture.items", updated: 1 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses one keyless table with the singular message",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query("CREATE TABLE fixture.notes (body text)");
      }

      await expect(merge(["fixture.notes"])).rejects.toThrow(
        "Cannot merge fixture.notes: it has no natural key and no primary key to match rows by.",
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches on a natural primary key when the table has no natural key",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.slugs (slug text PRIMARY KEY, label text)",
        );
      }
      await source.query(
        "INSERT INTO fixture.slugs VALUES ('one', 'new'), ('two', 'added')",
      );
      await target.query("INSERT INTO fixture.slugs VALUES ('one', 'old')");

      const results = await merge(["fixture.slugs"]);

      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.slugs", updated: 1 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a table that spans several pages, inserting and updating across them",
    async () => {
      expect.hasAssertions();

      const ids = [1, 2, 3, 4, 5].map(
        (n) => `019a0000-0000-7000-8000-00000000010${String(n)}`,
      );
      for (const [index, id] of ids.entries()) {
        await source.query(
          "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, $2)",
          [id, `source ${String(index)}`],
        );
      }
      await target.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'stale'), ($2, 'stale')",
        [ids[1], ids[4]],
      );

      const results = await merge(["fixture.widgets"], false, 2);

      expect(results).toStrictEqual([
        { inserted: 3, table: "fixture.widgets", updated: 2 },
      ]);
      await expect(targetWidgets()).resolves.toStrictEqual(
        Object.fromEntries(
          ids.map((id, index) => [id, `source ${String(index)}`]),
        ),
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "keeps every value exact across awkward column types",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.samples (id uuid PRIMARY KEY DEFAULT uuidv7(), amount numeric(30,10), big bigint, payload jsonb, raw json, blob bytea, tags text[], span interval, flag boolean, at timestamptz)",
        );
      }
      await source.query(
        String.raw`INSERT INTO fixture.samples (amount, big, payload, raw, blob, tags, span, flag, at) VALUES (
          '12345678901234567890.0123456789', 9007199254740993,
          '{"n": 1.50, "k": [1, 2], "z": null}', '{"a": 1}', convert_to('hello', 'UTF8'),
          ARRAY['a', 'b,c', NULL, 'q"t'], '1 day 02:03:04.5', true, '2026-01-01T00:00:00.123456Z')`,
      );
      const read = `SELECT amount::text, big::text, payload::text, raw::text, md5(blob) AS digest, tags::text, span::text, flag, at::text FROM fixture.samples`;

      await merge(["fixture.samples"]);

      const [copied] = await target.query(read);

      const [original] = await source.query(read);

      expect(copied).toStrictEqual(original);
      expect(copied).toMatchObject({
        amount: "12345678901234567890.0123456789",
        big: "9007199254740993",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "advances an identity counter past the rows it copied, but only for a real merge",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.counters (id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, label text)",
        );
      }
      await source.query(
        "INSERT INTO fixture.counters (id, label) VALUES (1, 'a'), (2, 'b'), (3, 'c')",
      );

      await merge(["fixture.counters"], true);
      const [dryRunNext] = await target.query<{ id: number }>(
        "INSERT INTO fixture.counters (label) VALUES ('after dry run') RETURNING id",
      );
      await target.query("TRUNCATE TABLE fixture.counters");
      await merge(["fixture.counters"]);
      const [next] = await target.query<{ id: number }>(
        "INSERT INTO fixture.counters (label) VALUES ('after merge') RETURNING id",
      );

      expect(dryRunNext?.id).toBe(1);
      expect(next?.id).toBe(4);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "never lowers a counter that is already ahead of the copied rows",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query(
          "CREATE TABLE fixture.counters (id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, label text)",
        );
      }
      await source.query(
        "INSERT INTO fixture.counters (id, label) VALUES (1, 'a')",
      );
      await target.query(
        "SELECT setval(pg_get_serial_sequence('fixture.counters', 'id'), 100)",
      );

      await merge(["fixture.counters"]);
      const [next] = await target.query<{ id: number }>(
        "INSERT INTO fixture.counters (label) VALUES ('next') RETURNING id",
      );

      expect(next?.id).toBe(101);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a table whose columns differ, naming the columns on each side",
    async () => {
      expect.hasAssertions();

      await target.query("ALTER TABLE fixture.widgets ADD COLUMN extra text");

      await expect(merge(["fixture.widgets"])).rejects.toThrow(
        /fixture\.widgets.*Only in the source: none\. Only in the target: extra/su,
      );

      await target.query("ALTER TABLE fixture.widgets DROP COLUMN extra");
      await source.query("ALTER TABLE fixture.widgets ADD COLUMN extra text");

      await expect(merge(["fixture.widgets"])).rejects.toThrow(
        /Only in the source: extra\. Only in the target: none/u,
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
