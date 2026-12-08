import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  startFixtureDatabase,
} from "../../../../../testing/fixture-persistence";
import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlMergeReferencesService } from "./modules/postgresql-merge-references/postgresql-merge-references.service";
import { PostgresqlMergeSqlService } from "./modules/postgresql-merge-sql/postgresql-merge-sql.service";
import { PostgresMergeError } from "./postgresql-merge.constants";
import { PostgresqlMergeService } from "./postgresql-merge.service";

import type { FixtureDatabase } from "../../../../../testing/fixture-persistence";
import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeResult } from "./postgresql-merge.types";

const SOURCE_TEAM = "019a0000-0000-7000-8000-000000000001";
const TARGET_TEAM = "019a0000-0000-7000-8000-000000000002";
const SOURCE_TAG = "019a0000-0000-7000-8000-000000000003";
const TARGET_TAG = "019a0000-0000-7000-8000-000000000004";
const MEMBER = "019a0000-0000-7000-8000-0000000000a1";
const OTHER = "019a0000-0000-7000-8000-0000000000a2";

const SCHEMA = [
  "CREATE TABLE fixture.ref_teams (id uuid PRIMARY KEY, name text NOT NULL, CONSTRAINT ref_teams_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.ref_tags (id uuid PRIMARY KEY, label text NOT NULL, CONSTRAINT ref_tags_natural_key UNIQUE (label))",
  "CREATE TABLE fixture.ref_members (id uuid PRIMARY KEY, team_id uuid REFERENCES fixture.ref_teams (id), name text NOT NULL, deleted_at timestamptz, CONSTRAINT ref_members_natural_key UNIQUE NULLS NOT DISTINCT (team_id, name))",
  "CREATE TABLE fixture.ref_memberships (team_id uuid NOT NULL REFERENCES fixture.ref_teams (id), tag_id uuid NOT NULL REFERENCES fixture.ref_tags (id), PRIMARY KEY (team_id, tag_id))",
  "CREATE TABLE fixture.ref_categories (id uuid PRIMARY KEY, name text NOT NULL, parent_id uuid REFERENCES fixture.ref_categories (id), CONSTRAINT ref_categories_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.ref_slugs (id uuid PRIMARY KEY, code text NOT NULL, CONSTRAINT ref_slugs_natural_key UNIQUE (code))",
  "CREATE TABLE fixture.ref_serials (id integer PRIMARY KEY, code text NOT NULL, CONSTRAINT ref_serials_natural_key UNIQUE (code))",
  "CREATE TABLE fixture.ref_owners (id uuid PRIMARY KEY, code text NOT NULL, UNIQUE (id, code))",
  "CREATE TABLE fixture.ref_owner_notes (id integer PRIMARY KEY, owner_id uuid, owner_code text, FOREIGN KEY (owner_id) REFERENCES fixture.ref_owners (id), FOREIGN KEY (owner_id, owner_code) REFERENCES fixture.ref_owners (id, code))",
  "CREATE TABLE fixture.ref_metrics (id uuid PRIMARY KEY, name text NOT NULL, expression_id uuid, CONSTRAINT ref_metrics_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.ref_exprs (id uuid PRIMARY KEY, metric_id uuid NOT NULL REFERENCES fixture.ref_metrics (id), kind text NOT NULL, CONSTRAINT ref_exprs_natural_key UNIQUE (metric_id, kind))",
  "ALTER TABLE fixture.ref_metrics ADD CONSTRAINT ref_metrics_expression_fkey FOREIGN KEY (expression_id) REFERENCES fixture.ref_exprs (id)",
  "CREATE TABLE fixture.ref_cycle_a (id uuid PRIMARY KEY, name text NOT NULL, b_id uuid NOT NULL, CONSTRAINT ref_cycle_a_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.ref_cycle_b (id uuid PRIMARY KEY, name text NOT NULL, a_id uuid NOT NULL REFERENCES fixture.ref_cycle_a (id) DEFERRABLE INITIALLY DEFERRED, CONSTRAINT ref_cycle_b_natural_key UNIQUE (name))",
  "ALTER TABLE fixture.ref_cycle_a ADD CONSTRAINT ref_cycle_a_b_fkey FOREIGN KEY (b_id) REFERENCES fixture.ref_cycle_b (id) DEFERRABLE INITIALLY DEFERRED",
  "CREATE TABLE fixture.ref_pairs (a integer NOT NULL, b integer NOT NULL, PRIMARY KEY (a, b))",
  "CREATE TABLE fixture.ref_pair_children (id integer PRIMARY KEY, a integer, b integer, FOREIGN KEY (a, b) REFERENCES fixture.ref_pairs (a, b))",
  "CREATE TABLE fixture.ref_nodes (id uuid PRIMARY KEY, name text NOT NULL, parent_id uuid REFERENCES fixture.ref_nodes (id), CONSTRAINT ref_nodes_natural_key UNIQUE NULLS NOT DISTINCT (name, parent_id))",
];

/** The connection a service call takes, from a fixture database's. */
function connectionOf({ connection }: FixtureDatabase): PostgresUriConnection {
  const { database, host, password, port, username } = connection;
  return { database, host, password, port, username };
}

describe(`${PostgresqlMergeService.name} references`, () => {
  let source: FixtureDatabase;
  let target: FixtureDatabase;
  const sql = new PostgresqlMergeSqlService();
  const service = new PostgresqlMergeService(
    new PostgresqlCredentialsService(),
    new PostgresqlMergeReferencesService(sql),
    sql,
    new PostgresqlTablesService(),
  );

  beforeAll(async () => {
    [source, target] = await Promise.all([
      startFixtureDatabase(),
      startFixtureDatabase(),
    ]);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    for (const database of [source, target]) {
      await database.query(
        "DROP TABLE IF EXISTS fixture.ref_cycle_a, fixture.ref_cycle_b, fixture.ref_exprs, fixture.ref_metrics, fixture.ref_owner_notes, fixture.ref_owners, fixture.ref_pair_children, fixture.ref_pairs, fixture.ref_nodes, fixture.ref_serials, fixture.ref_memberships, fixture.ref_members, fixture.ref_categories, fixture.ref_slugs, fixture.ref_tags, fixture.ref_teams",
      );
      for (const statement of SCHEMA) await database.query(statement);
    }
  });

  afterAll(async () => {
    await Promise.all([source.close(), target.close()]);
  });

  /** Merges `tables` from the source into the target. */
  async function merge(
    tables: readonly string[],
    {
      batchRows,
      dryRun = false,
    }: { batchRows?: number; dryRun?: boolean } = {},
  ): Promise<PostgresMergeResult[]> {
    return service.merge({
      batchRows,
      dryRun,
      source: connectionOf(source),
      tables,
      target: connectionOf(target),
    });
  }

  /** A team that has a different id in each database. */
  async function seedTeams(): Promise<void> {
    await source.query("INSERT INTO fixture.ref_teams VALUES ($1, 'core')", [
      SOURCE_TEAM,
    ]);
    await target.query("INSERT INTO fixture.ref_teams VALUES ($1, 'core')", [
      TARGET_TEAM,
    ]);
  }

  it(
    "lands a child under the target's id of its parent, which keeps its own",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_TEAM],
      );

      const results = await merge(["fixture.ref_members", "fixture.ref_teams"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.ref_teams", updated: 0 },
        { inserted: 1, table: "fixture.ref_members", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id FROM fixture.ref_teams"),
      ).resolves.toStrictEqual([{ id: TARGET_TEAM }]);
      await expect(
        target.query("SELECT id, team_id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([{ id: MEMBER, team_id: TARGET_TEAM }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a join table whose primary key is two translated foreign keys",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query("INSERT INTO fixture.ref_tags VALUES ($1, 'red')", [
        SOURCE_TAG,
      ]);
      await target.query("INSERT INTO fixture.ref_tags VALUES ($1, 'red')", [
        TARGET_TAG,
      ]);
      await source.query(
        "INSERT INTO fixture.ref_memberships VALUES ($1, $2)",
        [SOURCE_TEAM, SOURCE_TAG],
      );
      const tables = [
        "fixture.ref_memberships",
        "fixture.ref_tags",
        "fixture.ref_teams",
      ];

      const first = await merge(tables);
      const second = await merge(tables);

      expect(first.at(-1)).toStrictEqual({
        inserted: 1,
        table: "fixture.ref_memberships",
        updated: 0,
      });
      expect(second.at(-1)).toStrictEqual({
        inserted: 0,
        table: "fixture.ref_memberships",
        updated: 0,
      });
      await expect(
        target.query("SELECT team_id, tag_id FROM fixture.ref_memberships"),
      ).resolves.toStrictEqual([{ tag_id: TARGET_TAG, team_id: TARGET_TEAM }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches a child whose natural key holds a foreign key after translation",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_TEAM],
      );
      await target.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [OTHER, TARGET_TEAM],
      );

      const results = await merge(["fixture.ref_members", "fixture.ref_teams"]);

      expect(results.at(-1)).toStrictEqual({
        inserted: 0,
        table: "fixture.ref_members",
        updated: 0,
      });
      await expect(
        target.query("SELECT id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([{ id: OTHER }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "resolves a parent left out of the selection read-only, by its natural key",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_TEAM],
      );

      const results = await merge(["fixture.ref_members"]);

      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.ref_members", updated: 0 },
      ]);
      await expect(
        target.query("SELECT team_id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([{ team_id: TARGET_TEAM }]);
      await expect(
        target.query("SELECT id FROM fixture.ref_teams"),
      ).resolves.toStrictEqual([{ id: TARGET_TEAM }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "names the child, the foreign key and the parent when a read-only parent is absent from the target",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.ref_teams VALUES ($1, 'core')", [
        SOURCE_TEAM,
      ]);
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_TEAM],
      );

      const failure = await merge(["fixture.ref_members"]).catch(
        (error: unknown) => error,
      );

      expect(failure).toBeInstanceOf(PostgresMergeError);
      expect(String(failure)).toMatch(
        /fixture\.ref_members.*team_id.*fixture\.ref_teams.*target lacks/su,
      );
      await expect(
        target.query("SELECT id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a self-referencing row whose parent is on a later page",
    async () => {
      expect.hasAssertions();

      const ids = [
        "019a0000-0000-7000-8000-0000000000c1",
        "019a0000-0000-7000-8000-0000000000c2",
        "019a0000-0000-7000-8000-0000000000c3",
      ];
      // Read in name order: "a" points at "c", which comes after it.
      await source.query(
        "INSERT INTO fixture.ref_categories (id, name, parent_id) VALUES ($1, 'c', NULL), ($2, 'b', $1), ($3, 'a', $1)",
        ids,
      );
      await target.query(
        "INSERT INTO fixture.ref_categories (id, name) VALUES ('019a0000-0000-7000-8000-0000000000d1', 'c')",
      );

      const results = await merge(["fixture.ref_categories"], { batchRows: 1 });

      expect(results).toStrictEqual([
        { inserted: 2, table: "fixture.ref_categories", updated: 0 },
      ]);
      await expect(
        target.query(
          "SELECT child.name, parent.name AS parent FROM fixture.ref_categories AS child LEFT JOIN fixture.ref_categories AS parent ON parent.id = child.parent_id ORDER BY child.name",
        ),
      ).resolves.toStrictEqual([
        { name: "a", parent: "c" },
        { name: "b", parent: "c" },
        { name: "c", parent: null },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "counts a self-reference changed on a row that is otherwise equal as one update",
    async () => {
      expect.hasAssertions();

      const root = "019a0000-0000-7000-8000-0000000000c1";
      const leaf = "019a0000-0000-7000-8000-0000000000c2";
      for (const database of [source, target]) {
        await database.query(
          "INSERT INTO fixture.ref_categories (id, name) VALUES ($1, 'root'), ($2, 'leaf')",
          [root, leaf],
        );
      }
      await source.query(
        "UPDATE fixture.ref_categories SET parent_id = $1 WHERE id = $2",
        [root, leaf],
      );

      const results = await merge(["fixture.ref_categories"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.ref_categories", updated: 1 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "overwrites a soft-deleted target row with the source row, deletedAt included",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name, deleted_at) VALUES ($1, $2, 'ada', NULL)",
        [MEMBER, SOURCE_TEAM],
      );
      await target.query(
        "INSERT INTO fixture.ref_members (id, team_id, name, deleted_at) VALUES ($1, $2, 'ada', '2026-01-01T00:00:00Z')",
        [OTHER, TARGET_TEAM],
      );

      const results = await merge(["fixture.ref_members", "fixture.ref_teams"]);

      expect(results.at(-1)).toStrictEqual({
        inserted: 0,
        table: "fixture.ref_members",
        updated: 1,
      });
      await expect(
        target.query("SELECT id, deleted_at FROM fixture.ref_members"),
      ).resolves.toStrictEqual([{ deleted_at: null, id: OTHER }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "reports the same counts on a dry run as a real merge, and writes nothing",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_TEAM],
      );
      await source.query(
        "INSERT INTO fixture.ref_categories (id, name, parent_id) VALUES ('019a0000-0000-7000-8000-0000000000c1', 'root', NULL), ('019a0000-0000-7000-8000-0000000000c2', 'leaf', '019a0000-0000-7000-8000-0000000000c1')",
      );
      const tables = [
        "fixture.ref_categories",
        "fixture.ref_members",
        "fixture.ref_teams",
      ];

      const dry = await merge(tables, { dryRun: true });

      await expect(
        target.query("SELECT id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([]);
      await expect(
        target.query("SELECT id FROM fixture.ref_categories"),
      ).resolves.toStrictEqual([]);
      await expect(merge(tables)).resolves.toStrictEqual(dry);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a new row whose id another target row holds, naming the table",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.ref_slugs VALUES ($1, 'new')", [
        MEMBER,
      ]);
      await target.query("INSERT INTO fixture.ref_slugs VALUES ($1, 'old')", [
        MEMBER,
      ]);

      await expect(merge(["fixture.ref_slugs"])).rejects.toThrow(
        /Cannot merge fixture\.ref_slugs.*primary keys/su,
      );
      await expect(
        target.query("SELECT code FROM fixture.ref_slugs"),
      ).resolves.toStrictEqual([{ code: "old" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a source row whose id a target row of another natural key holds, when the row matches another target row",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.ref_serials VALUES (1, 'a')");
      await target.query(
        "INSERT INTO fixture.ref_serials VALUES (1, 'b'), (2, 'a')",
      );

      const results = await merge(["fixture.ref_serials"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.ref_serials", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id, code FROM fixture.ref_serials ORDER BY id"),
      ).resolves.toStrictEqual([
        { code: "b", id: 1 },
        { code: "a", id: 2 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a composite foreign key to a parent with an id map, naming the child, key and parent",
    async () => {
      expect.hasAssertions();

      const failure = await merge([
        "fixture.ref_owner_notes",
        "fixture.ref_owners",
      ]).catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(PostgresMergeError);
      expect(String(failure)).toMatch(
        /fixture\.ref_owner_notes.*ref_owner_notes_owner_id_owner_code_fkey.*fixture\.ref_owners/su,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies a composite foreign key to a merged parent whose primary key is composite",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.ref_pairs VALUES (1, 2)");
      await source.query(
        "INSERT INTO fixture.ref_pair_children VALUES (7, 1, 2)",
      );

      const results = await merge([
        "fixture.ref_pair_children",
        "fixture.ref_pairs",
      ]);

      expect(results.map(({ inserted }) => inserted)).toStrictEqual([1, 1]);
      await expect(
        target.query("SELECT id, a, b FROM fixture.ref_pair_children"),
      ).resolves.toStrictEqual([{ a: 1, b: 2, id: 7 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies a composite foreign key to a parent that is not merged and has no id map",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query("INSERT INTO fixture.ref_pairs VALUES (1, 2)");
      }
      await source.query(
        "INSERT INTO fixture.ref_pair_children VALUES (7, 1, 2)",
      );

      await merge(["fixture.ref_pair_children"]);

      await expect(
        target.query("SELECT id, a, b FROM fixture.ref_pair_children"),
      ).resolves.toStrictEqual([{ a: 1, b: 2, id: 7 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "lands a child under a parent that the same merge inserts",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.ref_teams VALUES ($1, 'new')", [
        SOURCE_TEAM,
      ]);
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_TEAM],
      );

      await merge(["fixture.ref_members", "fixture.ref_teams"]);

      await expect(
        target.query("SELECT team_id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([{ team_id: SOURCE_TEAM }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "translates every child of a parent merged across several pages",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $3, 'a'), ($2, $3, 'b'), ('019a0000-0000-7000-8000-0000000000a3', $3, 'c')",
        [MEMBER, OTHER, SOURCE_TEAM],
      );

      const results = await merge(
        ["fixture.ref_members", "fixture.ref_teams"],
        { batchRows: 1 },
      );

      expect(results.at(-1)?.inserted).toBe(3);
      await expect(
        target.query("SELECT DISTINCT team_id FROM fixture.ref_members"),
      ).resolves.toStrictEqual([{ team_id: TARGET_TEAM }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "overwrites a live target row with a soft-deleted source row",
    async () => {
      expect.hasAssertions();

      await seedTeams();
      await source.query(
        "INSERT INTO fixture.ref_members (id, team_id, name, deleted_at) VALUES ($1, $2, 'ada', '2026-02-02T00:00:00Z')",
        [MEMBER, SOURCE_TEAM],
      );
      await target.query(
        "INSERT INTO fixture.ref_members (id, team_id, name) VALUES ($1, $2, 'ada')",
        [OTHER, TARGET_TEAM],
      );

      await merge(["fixture.ref_members", "fixture.ref_teams"]);

      await expect(
        target.query(
          "SELECT deleted_at IS NOT NULL AS deleted FROM fixture.ref_members",
        ),
      ).resolves.toStrictEqual([{ deleted: true }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a self-reference inside the natural key when its parent an earlier page wrote, and refuses one on the same page",
    async () => {
      expect.hasAssertions();

      const root = "019a0000-0000-7000-8000-0000000000c1";
      const leaf = "019a0000-0000-7000-8000-0000000000c2";
      await source.query(
        "INSERT INTO fixture.ref_nodes VALUES ($1, 'a-root', NULL), ($2, 'b-leaf', $1)",
        [root, leaf],
      );

      await expect(
        merge(["fixture.ref_nodes"], { batchRows: 2 }),
      ).rejects.toThrow(/fixture\.ref_nodes.*parent_id/su);

      const results = await merge(["fixture.ref_nodes"], { batchRows: 1 });

      expect(results).toStrictEqual([
        { inserted: 2, table: "fixture.ref_nodes", updated: 0 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  /** One metric and its expression, which point at each other. */
  async function seedCycle(
    database: FixtureDatabase,
    [metric, expression]: readonly [string, string],
  ): Promise<void> {
    await database.query(
      "INSERT INTO fixture.ref_metrics (id, name) VALUES ($1, 'm')",
      [metric],
    );
    await database.query(
      "INSERT INTO fixture.ref_exprs (id, metric_id, kind) VALUES ($1, $2, 'metric')",
      [expression, metric],
    );
    await database.query(
      "UPDATE fixture.ref_metrics SET expression_id = $1 WHERE id = $2",
      [expression, metric],
    );
  }

  const CYCLE_TABLES = ["fixture.ref_exprs", "fixture.ref_metrics"];
  const SOURCE_IDS = [SOURCE_TEAM, SOURCE_TAG] as const;
  const TARGET_IDS = [TARGET_TEAM, TARGET_TAG] as const;

  it(
    "merges a nullable foreign-key cycle between two selected tables into an empty target",
    async () => {
      expect.hasAssertions();

      await seedCycle(source, SOURCE_IDS);

      const dry = await merge(CYCLE_TABLES, { dryRun: true });
      const results = await merge(CYCLE_TABLES);

      expect(results).toStrictEqual(dry);
      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.ref_metrics", updated: 0 },
        { inserted: 1, table: "fixture.ref_exprs", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id, expression_id FROM fixture.ref_metrics"),
      ).resolves.toStrictEqual([
        { expression_id: SOURCE_TAG, id: SOURCE_TEAM },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    ["the same ids", SOURCE_IDS],
    ["different ids", TARGET_IDS],
  ])(
    "leaves a nullable foreign-key cycle as it is when both databases hold it with %s",
    async (_name, targetIds) => {
      expect.hasAssertions();

      await seedCycle(source, SOURCE_IDS);
      await seedCycle(target, targetIds);

      const results = await merge(CYCLE_TABLES);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.ref_metrics", updated: 0 },
        { inserted: 0, table: "fixture.ref_exprs", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id, expression_id FROM fixture.ref_metrics"),
      ).resolves.toStrictEqual([
        { expression_id: targetIds[1], id: targetIds[0] },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a cycle whose every foreign key is required, naming the table and key",
    async () => {
      expect.hasAssertions();

      await source.query(
        "WITH a AS (INSERT INTO fixture.ref_cycle_a VALUES ($1, 'a', $2)) INSERT INTO fixture.ref_cycle_b VALUES ($2, 'b', $1)",
        [SOURCE_TEAM, SOURCE_TAG],
      );

      await expect(
        merge(["fixture.ref_cycle_a", "fixture.ref_cycle_b"]),
      ).rejects.toThrow(/fixture\.ref_cycle_[ab].*foreign key [ab]_id/su);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
