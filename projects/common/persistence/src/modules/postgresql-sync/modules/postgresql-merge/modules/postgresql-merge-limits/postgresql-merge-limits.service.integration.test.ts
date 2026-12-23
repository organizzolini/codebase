import { PostgresQueryRunner } from "typeorm/driver/postgres/PostgresQueryRunner.js";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  startFixtureDatabase,
} from "../../../../../../../testing/fixtures/fixture-persistence";
import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlMergeService } from "../../postgresql-merge.service";
import { PostgresqlMergeCatalogService } from "../postgresql-merge-catalog/postgresql-merge-catalog.service";
import { PostgresqlMergeLinksService } from "../postgresql-merge-links/postgresql-merge-links.service";
import { PostgresqlMergeRowsService } from "../postgresql-merge-rows/postgresql-merge-rows.service";
import { PostgresqlMergeSqlService } from "../postgresql-merge-sql/postgresql-merge-sql.service";

import { PostgresqlMergeLimitsService } from "./postgresql-merge-limits.service";

import type { FixtureDatabase } from "../../../../../../../testing/fixtures/fixture-persistence";
import type { PostgresUriConnection } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeResult } from "../../postgresql-merge.types";

/** Parents before children; `links` also needs `tags`, and `slots` a composite key. */
const TABLES = [
  "events",
  "tags",
  "links",
  "notes",
  "others",
  "days",
  "slots",
  "spans",
];

const SCHEMA = [
  "CREATE TABLE fixture.events (id int PRIMARY KEY, month int NOT NULL)",
  "CREATE TABLE fixture.tags (id int PRIMARY KEY)",
  "CREATE TABLE fixture.links (id int PRIMARY KEY, event_id int REFERENCES fixture.events, tag_id int NOT NULL REFERENCES fixture.tags)",
  "CREATE TABLE fixture.notes (id int PRIMARY KEY, link_id int NOT NULL REFERENCES fixture.links)",
  "CREATE TABLE fixture.others (id int PRIMARY KEY)",
  'CREATE TABLE fixture.days ("on" int, ordinal int, month int NOT NULL, PRIMARY KEY ("on", ordinal))',
  'CREATE TABLE fixture.slots (id int PRIMARY KEY, "on" int, ordinal int, FOREIGN KEY ("on", ordinal) REFERENCES fixture.days)',
  "CREATE TABLE fixture.spans (id int PRIMARY KEY, first_day date NOT NULL, last_day date NOT NULL)",
];

/** The connection a service call takes, from a fixture database's. */
function connectionOf({ connection }: FixtureDatabase): PostgresUriConnection {
  const { database, host, password, port, username } = connection;
  return { database, host, password, port, username };
}

describe(PostgresqlMergeLimitsService, () => {
  let source: FixtureDatabase;
  let target: FixtureDatabase;
  const sql = new PostgresqlMergeSqlService();
  const limits = new PostgresqlMergeLimitsService();
  const service = new PostgresqlMergeService(
    new PostgresqlMergeCatalogService(new PostgresqlTablesService()),
    new PostgresqlCredentialsService(),
    limits,
    new PostgresqlMergeLinksService(sql),
    new PostgresqlMergeRowsService(sql),
  );

  beforeAll(async () => {
    [source, target] = await Promise.all([
      startFixtureDatabase(),
      startFixtureDatabase(),
    ]);
    for (const database of [source, target]) {
      for (const statement of SCHEMA) await database.query(statement);
    }
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    const all = TABLES.map((table) => `fixture.${table}`).join(", ");
    for (const database of [source, target]) {
      await database.query(`TRUNCATE TABLE ${all}`);
    }
    for (const statement of [
      "INSERT INTO fixture.events VALUES (1, 1), (2, 2), (3, 3)",
      "INSERT INTO fixture.tags VALUES (1), (2)",
      "INSERT INTO fixture.links VALUES (10, 1, 1), (20, 2, 1), (30, 3, 2), (40, NULL, 2)",
      "INSERT INTO fixture.notes VALUES (100, 10), (200, 20), (300, 30), (400, 40)",
      "INSERT INTO fixture.others VALUES (1), (2)",
      "INSERT INTO fixture.days VALUES (1, 1, 1), (1, 2, 2)",
      "INSERT INTO fixture.slots VALUES (1, 1, 1), (2, 1, 2), (3, 1, NULL), (4, NULL, 2)",
      "INSERT INTO fixture.spans VALUES (1, '-infinity', 'infinity'), (2, '2026-03-05', '2026-03-06')",
    ]) {
      await source.query(statement);
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await Promise.all([source.close(), target.close()]);
  });

  /** Merges `tables`, every one by default, into the target under `filters`. */
  async function merge(
    filters: Readonly<Record<string, string>>,
    { dryRun = false, pageRows = 1, tables = TABLES } = {},
  ): Promise<PostgresMergeResult[]> {
    return service.merge({
      dryRun,
      filters: new Map(
        Object.entries(filters).map(([table, condition]) => [
          `fixture.${table}`,
          condition,
        ]),
      ),
      pageRows,
      source: connectionOf(source),
      tables: tables.map((table) => `fixture.${table}`),
      target: connectionOf(target),
    });
  }

  /** The target's ids of `table`, or `column` of its rows, in order. */
  async function copied(table: string): Promise<unknown[]> {
    const column = table === "days" ? "ordinal" : "id";
    const rows = await target.query<{ id: unknown }>(
      `SELECT ${column} AS id FROM fixture.${table} ORDER BY 1`,
    );
    return rows.map(({ id }) => id);
  }

  it(
    "limits a parent's child and grandchild, keeps null keys, and copies the rest whole",
    async () => {
      expect.hasAssertions();

      await merge({ events: "month = 1" });

      await expect(copied("events")).resolves.toStrictEqual([1]);
      await expect(copied("links")).resolves.toStrictEqual([10, 40]);
      await expect(copied("notes")).resolves.toStrictEqual([100, 400]);
      await expect(copied("tags")).resolves.toStrictEqual([1, 2]);
      await expect(copied("others")).resolves.toStrictEqual([1, 2]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "keeps the rows already in the target, so a second limit adds to the first",
    async () => {
      expect.hasAssertions();

      await merge({ events: "month = 1" });
      await merge({ events: "month = 2" });

      await expect(copied("events")).resolves.toStrictEqual([1, 2]);
      await expect(copied("notes")).resolves.toStrictEqual([100, 200, 400]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies a child of two limited parents only when both are copied",
    async () => {
      expect.hasAssertions();

      await merge({ events: "month < 3", tags: "id = 2" });

      await expect(copied("links")).resolves.toStrictEqual([40]);
      await expect(copied("notes")).resolves.toStrictEqual([400]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "keeps an `or` condition from widening a filtered child or its parents' limit",
    async () => {
      expect.hasAssertions();

      await merge({
        events: "month = 1 or month = 2 -- the first two",
        links: "id = 20 or id = 30",
      });

      await expect(copied("links")).resolves.toStrictEqual([20]);
      await expect(copied("notes")).resolves.toStrictEqual([200]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches every column of a composite key, and keeps a partly null one",
    async () => {
      expect.hasAssertions();

      await merge({ days: "month = 1" });

      await expect(copied("days")).resolves.toStrictEqual([1]);
      await expect(copied("slots")).resolves.toStrictEqual([1, 3, 4]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "translates through a parent outside the sync under a limit",
    async () => {
      expect.hasAssertions();

      await target.query("INSERT INTO fixture.tags VALUES (1), (2)");
      await merge(
        { events: "month = 1" },
        { tables: ["events", "links", "notes"] },
      );

      await expect(copied("links")).resolves.toStrictEqual([10, 40]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "counts only the rows within the limit on a dry run",
    async () => {
      expect.hasAssertions();

      const results = await merge({ events: "month = 1" }, { dryRun: true });

      expect(
        Object.fromEntries(
          results.map(({ inserted, table }) => [table, inserted]),
        ),
      ).toMatchObject({ "fixture.events": 1, "fixture.links": 2 });
      await expect(copied("events")).resolves.toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "sends the same statements as before when there is no filter",
    async () => {
      expect.hasAssertions();

      const limiting = vi.spyOn(limits, "limitTables");
      const sent = vi.spyOn(PostgresQueryRunner.prototype, "query");
      await merge({});
      const statements = sent.mock.calls.map(([statement]) => statement);

      expect(limiting).not.toHaveBeenCalled();
      expect(statements).not.toContain("SET TRANSACTION READ ONLY");
      expect(
        statements.filter((statement) => statement.startsWith("DECLARE")),
      ).not.toContainEqual(expect.stringContaining("WHERE"));
      await expect(copied("notes")).resolves.toHaveLength(4);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fails, naming the condition, when a filter matches nothing",
    async () => {
      expect.hasAssertions();

      await expect(merge({ events: "month = 13" })).rejects.toThrow(
        /--filter fixture\.events=month = 13 matches no rows/u,
      );
      await expect(copied("tags")).resolves.toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fails an empty period that open-ended rows overlap, when one must start in it",
    async () => {
      expect.hasAssertions();

      /** Rows overlapping a month, provided some row starts inside it. */
      const during = (first: string, last: string): string =>
        `first_day <= date '${last}' and last_day >= date '${first}' and exists (select from fixture.spans where first_day between date '${first}' and date '${last}')`;

      await expect(
        merge({ spans: during("2030-01-01", "2030-01-31") }),
      ).rejects.toThrow(/matches no rows/u);

      await merge({ spans: during("2026-03-01", "2026-03-31") });

      await expect(copied("spans")).resolves.toStrictEqual([1, 2]);

      const plan = await source.query(
        `EXPLAIN (FORMAT JSON) SELECT * FROM fixture.spans WHERE ${during("2026-03-01", "2026-03-31")}`,
      );

      // Uncorrelated, so Postgres evaluates it once for the whole statement.
      expect(JSON.stringify(plan)).toContain(
        '"Parent Relationship":"InitPlan"',
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    [
      "a second statement",
      "true) LIMIT 1; COMMIT; DELETE FROM fixture.others; SELECT (1",
      /multiple commands/u,
    ],
    ["a function that writes", "fixture.purge()", /read-only transaction/u],
  ])(
    "lets no condition write to the source with %s",
    async (_name, condition, refusal) => {
      expect.hasAssertions();

      await source.query(
        "CREATE OR REPLACE FUNCTION fixture.purge() RETURNS boolean LANGUAGE sql AS 'DELETE FROM fixture.others; SELECT true'",
      );

      await expect(merge({ events: condition })).rejects.toThrow(refusal);
      await expect(
        source.query("SELECT id FROM fixture.others"),
      ).resolves.toHaveLength(2);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    ["an anti-join past a nullable key", "events", "month = 1", "NOT EXISTS"],
    ["a semi-join past NOT NULL keys", "links", "id < 200", "EXISTS"],
  ])(
    "plans a limit as %s, never a scan per row",
    async (_name, filtered, condition, clause) => {
      expect.hasAssertions();

      for (const statement of [
        "INSERT INTO fixture.events SELECT n, n % 100 FROM generate_series(100, 50000) AS n",
        "INSERT INTO fixture.links SELECT n, n, 1 FROM generate_series(100, 50000) AS n",
        "INSERT INTO fixture.notes SELECT n + 1000000, n FROM generate_series(100, 50000) AS n",
        "ANALYZE fixture.events",
        "ANALYZE fixture.links",
        "ANALYZE fixture.notes",
      ]) {
        await source.query(statement);
      }
      const tables = ["events", "tags", "links", "notes"].map((name) => ({
        columns: { all: [], matchKey: [], nullable: [], primary: [] },
        links: [],
        map: undefined,
        name: `"fixture"."${name}"`,
        table: `fixture.${name}`,
      }));
      const limited = await limits.limitTables(
        async (statement, parameters) => source.query(statement, parameters),
        { filters: new Map([[`fixture.${filtered}`, condition]]), tables },
      );
      const below = limited.filter(
        ({ limit, table }) =>
          limit !== undefined && table !== `fixture.${filtered}`,
      );

      expect(below).not.toHaveLength(0);

      for (const { limit, name } of below) {
        const plan = await source.query(
          `EXPLAIN (FORMAT JSON) SELECT * FROM ${name} WHERE ${limit ?? ""} ORDER BY id`,
        );
        const text = JSON.stringify(plan);

        // Postgres may run a semi-join over a unique parent as an inner join.
        expect(limit).toMatch(new RegExp(`^${clause} `, "u"));
        expect(text).toContain('"Join Type"');
        expect(text.includes('"Join Type":"Anti"')).toBe(
          clause === "NOT EXISTS",
        );
        expect(text).not.toContain("SubPlan");
      }
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
