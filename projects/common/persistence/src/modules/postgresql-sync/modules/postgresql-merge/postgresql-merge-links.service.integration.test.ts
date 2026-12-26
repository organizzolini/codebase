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

const SOURCE_PARENT = "019a0000-0000-7000-8000-000000000001";
const TARGET_PARENT = "019a0000-0000-7000-8000-000000000002";
const SOURCE_TAG = "019a0000-0000-7000-8000-000000000003";
const TARGET_TAG = "019a0000-0000-7000-8000-000000000004";
const MEMBER = "019a0000-0000-7000-8000-0000000000a1";
const OTHER = "019a0000-0000-7000-8000-0000000000a2";

const SCHEMA = [
  "CREATE TABLE fixture.link_parents (id uuid PRIMARY KEY, name text NOT NULL, CONSTRAINT link_parents_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.link_tags (id uuid PRIMARY KEY, label text NOT NULL, CONSTRAINT link_tags_natural_key UNIQUE (label))",
  "CREATE TABLE fixture.link_members (id uuid PRIMARY KEY, parent_id uuid REFERENCES fixture.link_parents (id), name text NOT NULL, deleted_at timestamptz, CONSTRAINT link_members_natural_key UNIQUE NULLS NOT DISTINCT (parent_id, name))",
  "CREATE TABLE fixture.link_memberships (parent_id uuid NOT NULL REFERENCES fixture.link_parents (id), tag_id uuid NOT NULL REFERENCES fixture.link_tags (id), PRIMARY KEY (parent_id, tag_id))",
  "CREATE TABLE fixture.link_categories (id uuid PRIMARY KEY, name text NOT NULL, parent_id uuid REFERENCES fixture.link_categories (id), CONSTRAINT link_categories_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.link_levels (id uuid PRIMARY KEY, name text NOT NULL, kind text, parent_id uuid REFERENCES fixture.link_levels (id), CONSTRAINT link_levels_kind CHECK (kind IS NULL OR parent_id IS NOT NULL), CONSTRAINT link_levels_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.link_slugs (id uuid PRIMARY KEY, code text NOT NULL, CONSTRAINT link_slugs_natural_key UNIQUE (code))",
  "CREATE TABLE fixture.link_serials (id integer PRIMARY KEY, code text NOT NULL, CONSTRAINT link_serials_natural_key UNIQUE (code))",
  "CREATE TABLE fixture.link_owners (id uuid PRIMARY KEY, code text NOT NULL, UNIQUE (id, code))",
  "CREATE TABLE fixture.link_owner_notes (id integer PRIMARY KEY, owner_id uuid, owner_code text, FOREIGN KEY (owner_id) REFERENCES fixture.link_owners (id), FOREIGN KEY (owner_id, owner_code) REFERENCES fixture.link_owners (id, code))",
  "CREATE TABLE fixture.link_metrics (id uuid PRIMARY KEY, name text NOT NULL, expression_id uuid, CONSTRAINT link_metrics_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.link_exprs (id uuid PRIMARY KEY, metric_id uuid NOT NULL REFERENCES fixture.link_metrics (id), kind text NOT NULL, CONSTRAINT link_exprs_natural_key UNIQUE (metric_id, kind))",
  "CREATE TABLE fixture.link_formulas (id uuid PRIMARY KEY, name text NOT NULL, root_id uuid, CONSTRAINT link_formulas_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.link_terms (id uuid PRIMARY KEY, formula_id uuid REFERENCES fixture.link_formulas (id), kind text NOT NULL, CONSTRAINT link_terms_kind CHECK (kind <> 'formula' OR formula_id IS NOT NULL), CONSTRAINT link_terms_natural_key UNIQUE (kind))",
  "ALTER TABLE fixture.link_formulas ADD CONSTRAINT link_formulas_root_fkey FOREIGN KEY (root_id) REFERENCES fixture.link_terms (id)",
  "ALTER TABLE fixture.link_metrics ADD CONSTRAINT link_metrics_expression_fkey FOREIGN KEY (expression_id) REFERENCES fixture.link_exprs (id)",
  "CREATE TABLE fixture.link_cycle_a (id uuid PRIMARY KEY, name text NOT NULL, b_id uuid NOT NULL, CONSTRAINT link_cycle_a_natural_key UNIQUE (name))",
  "CREATE TABLE fixture.link_cycle_b (id uuid PRIMARY KEY, name text NOT NULL, a_id uuid NOT NULL REFERENCES fixture.link_cycle_a (id) DEFERRABLE INITIALLY DEFERRED, CONSTRAINT link_cycle_b_natural_key UNIQUE (name))",
  "ALTER TABLE fixture.link_cycle_a ADD CONSTRAINT link_cycle_a_b_fkey FOREIGN KEY (b_id) REFERENCES fixture.link_cycle_b (id) DEFERRABLE INITIALLY DEFERRED",
  "CREATE TABLE fixture.link_pairs (a integer NOT NULL, b integer NOT NULL, PRIMARY KEY (a, b))",
  "CREATE TABLE fixture.link_pair_children (id integer PRIMARY KEY, a integer, b integer, FOREIGN KEY (a, b) REFERENCES fixture.link_pairs (a, b))",
  "CREATE TABLE fixture.link_nodes (id uuid PRIMARY KEY, name text NOT NULL, parent_id uuid REFERENCES fixture.link_nodes (id), CONSTRAINT link_nodes_natural_key UNIQUE NULLS NOT DISTINCT (name, parent_id))",
];

/** The connection a service call takes, from a fixture database's. */
function connectionOf({ connection }: FixtureDatabase): PostgresUriConnection {
  const { database, host, password, port, username } = connection;
  return { database, host, password, port, username };
}

describe(`${PostgresqlMergeService.name} links`, () => {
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
      await database.query(
        "DROP TABLE IF EXISTS fixture.link_levels, fixture.link_formulas, fixture.link_terms, fixture.link_cycle_a, fixture.link_cycle_b, fixture.link_exprs, fixture.link_metrics, fixture.link_owner_notes, fixture.link_owners, fixture.link_pair_children, fixture.link_pairs, fixture.link_nodes, fixture.link_serials, fixture.link_memberships, fixture.link_members, fixture.link_categories, fixture.link_slugs, fixture.link_tags, fixture.link_parents",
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
    { dryRun = false, pageRows }: { dryRun?: boolean; pageRows?: number } = {},
  ): Promise<PostgresMergeResult[]> {
    return service.merge({
      dryRun,
      pageRows,
      source: connectionOf(source),
      tables,
      target: connectionOf(target),
    });
  }

  /** A parent that has a different id in each database. */
  async function seedParents(): Promise<void> {
    await source.query("INSERT INTO fixture.link_parents VALUES ($1, 'core')", [
      SOURCE_PARENT,
    ]);
    await target.query("INSERT INTO fixture.link_parents VALUES ($1, 'core')", [
      TARGET_PARENT,
    ]);
  }

  it(
    "lands a child under the target's id of its parent, which keeps its own",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_PARENT],
      );

      const results = await merge([
        "fixture.link_members",
        "fixture.link_parents",
      ]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.link_parents", updated: 0 },
        { inserted: 1, table: "fixture.link_members", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id FROM fixture.link_parents"),
      ).resolves.toStrictEqual([{ id: TARGET_PARENT }]);
      await expect(
        target.query("SELECT id, parent_id FROM fixture.link_members"),
      ).resolves.toStrictEqual([{ id: MEMBER, parent_id: TARGET_PARENT }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a join table whose primary key is two translated foreign keys",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query("INSERT INTO fixture.link_tags VALUES ($1, 'red')", [
        SOURCE_TAG,
      ]);
      await target.query("INSERT INTO fixture.link_tags VALUES ($1, 'red')", [
        TARGET_TAG,
      ]);
      await source.query(
        "INSERT INTO fixture.link_memberships VALUES ($1, $2)",
        [SOURCE_PARENT, SOURCE_TAG],
      );
      const tables = [
        "fixture.link_memberships",
        "fixture.link_tags",
        "fixture.link_parents",
      ];

      const first = await merge(tables);
      const second = await merge(tables);

      expect(first.at(-1)).toStrictEqual({
        inserted: 1,
        table: "fixture.link_memberships",
        updated: 0,
      });
      expect(second.at(-1)).toStrictEqual({
        inserted: 0,
        table: "fixture.link_memberships",
        updated: 0,
      });
      await expect(
        target.query("SELECT parent_id, tag_id FROM fixture.link_memberships"),
      ).resolves.toStrictEqual([
        { parent_id: TARGET_PARENT, tag_id: TARGET_TAG },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "matches a child whose natural key holds a foreign key after translation",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_PARENT],
      );
      await target.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [OTHER, TARGET_PARENT],
      );

      const results = await merge([
        "fixture.link_members",
        "fixture.link_parents",
      ]);

      expect(results.at(-1)).toStrictEqual({
        inserted: 0,
        table: "fixture.link_members",
        updated: 0,
      });
      await expect(
        target.query("SELECT id FROM fixture.link_members"),
      ).resolves.toStrictEqual([{ id: OTHER }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "resolves a parent left out of the selection read-only, by its natural key",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_PARENT],
      );

      const results = await merge(["fixture.link_members"]);

      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.link_members", updated: 0 },
      ]);
      await expect(
        target.query("SELECT parent_id FROM fixture.link_members"),
      ).resolves.toStrictEqual([{ parent_id: TARGET_PARENT }]);
      await expect(
        target.query("SELECT id FROM fixture.link_parents"),
      ).resolves.toStrictEqual([{ id: TARGET_PARENT }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "names the child, the foreign key and the parent when a read-only parent is absent from the target",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.link_parents VALUES ($1, 'core')",
        [SOURCE_PARENT],
      );
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_PARENT],
      );

      const failure = await merge(["fixture.link_members"]).catch(
        (error: unknown) => error,
      );

      expect(failure).toBeInstanceOf(PostgresMergeError);
      expect(String(failure)).toMatch(
        /fixture\.link_members.*parent_id.*fixture\.link_parents.*target lacks/su,
      );
      await expect(
        target.query("SELECT id FROM fixture.link_members"),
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
        "INSERT INTO fixture.link_categories (id, name, parent_id) VALUES ($1, 'c', NULL), ($2, 'b', $1), ($3, 'a', $1)",
        ids,
      );
      await target.query(
        "INSERT INTO fixture.link_categories (id, name) VALUES ('019a0000-0000-7000-8000-0000000000d1', 'c')",
      );

      const results = await merge(["fixture.link_categories"], { pageRows: 1 });

      expect(results).toStrictEqual([
        { inserted: 2, table: "fixture.link_categories", updated: 0 },
      ]);
      await expect(
        target.query(
          "SELECT child.name, parent.name AS parent FROM fixture.link_categories AS child LEFT JOIN fixture.link_categories AS parent ON parent.id = child.parent_id ORDER BY child.name",
        ),
      ).resolves.toStrictEqual([
        { name: "a", parent: "c" },
        { name: "b", parent: "c" },
        { name: "c", parent: null },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([1, 2, 100])(
    "writes a self-reference a check reads with its row, parents first, %i rows a page",
    async (pageRows) => {
      expect.hasAssertions();

      // Read in name order, every child comes before its parent.
      await source.query(
        "INSERT INTO fixture.link_levels (id, name, kind, parent_id) VALUES ('019a0000-0000-7000-8000-0000000000c1', 'd', NULL, NULL), ('019a0000-0000-7000-8000-0000000000c2', 'c', 'number', '019a0000-0000-7000-8000-0000000000c1'), ('019a0000-0000-7000-8000-0000000000c3', 'b', 'number', '019a0000-0000-7000-8000-0000000000c2'), ('019a0000-0000-7000-8000-0000000000c4', 'a', 'number', '019a0000-0000-7000-8000-0000000000c2')",
      );
      await target.query(
        "INSERT INTO fixture.link_levels (id, name) VALUES ('019a0000-0000-7000-8000-0000000000d1', 'd')",
      );

      const first = await merge(["fixture.link_levels"], { pageRows });
      const second = await merge(["fixture.link_levels"], { pageRows });

      expect([first, second]).toStrictEqual([
        [{ inserted: 3, table: "fixture.link_levels", updated: 0 }],
        [{ inserted: 0, table: "fixture.link_levels", updated: 0 }],
      ]);
      await expect(
        target.query(
          "SELECT child.name, parent.name AS parent FROM fixture.link_levels AS child LEFT JOIN fixture.link_levels AS parent ON parent.id = child.parent_id ORDER BY child.name",
        ),
      ).resolves.toStrictEqual([
        { name: "a", parent: "c" },
        { name: "b", parent: "c" },
        { name: "c", parent: "d" },
        { name: "d", parent: null },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses rows whose checked self-references form a loop, writing nothing",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.link_levels (id, name, kind, parent_id) VALUES ('019a0000-0000-7000-8000-0000000000c1', 'a', 'number', '019a0000-0000-7000-8000-0000000000c2'), ('019a0000-0000-7000-8000-0000000000c2', 'b', 'number', '019a0000-0000-7000-8000-0000000000c1')",
      );

      await expect(merge(["fixture.link_levels"])).rejects.toThrow(
        PostgresMergeError,
      );
      await expect(
        target.query("SELECT id FROM fixture.link_levels"),
      ).resolves.toStrictEqual([]);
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
          "INSERT INTO fixture.link_categories (id, name) VALUES ($1, 'root'), ($2, 'leaf')",
          [root, leaf],
        );
      }
      await source.query(
        "UPDATE fixture.link_categories SET parent_id = $1 WHERE id = $2",
        [root, leaf],
      );

      const results = await merge(["fixture.link_categories"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.link_categories", updated: 1 },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "overwrites a soft-deleted target row with the source row, deletedAt included",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name, deleted_at) VALUES ($1, $2, 'ada', NULL)",
        [MEMBER, SOURCE_PARENT],
      );
      await target.query(
        "INSERT INTO fixture.link_members (id, parent_id, name, deleted_at) VALUES ($1, $2, 'ada', '2026-01-01T00:00:00Z')",
        [OTHER, TARGET_PARENT],
      );

      const results = await merge([
        "fixture.link_members",
        "fixture.link_parents",
      ]);

      expect(results.at(-1)).toStrictEqual({
        inserted: 0,
        table: "fixture.link_members",
        updated: 1,
      });
      await expect(
        target.query("SELECT id, deleted_at FROM fixture.link_members"),
      ).resolves.toStrictEqual([{ deleted_at: null, id: OTHER }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "reports the same counts on a dry run as a real merge, and writes nothing",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_PARENT],
      );
      await source.query(
        "INSERT INTO fixture.link_categories (id, name, parent_id) VALUES ('019a0000-0000-7000-8000-0000000000c1', 'root', NULL), ('019a0000-0000-7000-8000-0000000000c2', 'leaf', '019a0000-0000-7000-8000-0000000000c1')",
      );
      const tables = [
        "fixture.link_categories",
        "fixture.link_members",
        "fixture.link_parents",
      ];

      const dry = await merge(tables, { dryRun: true });

      await expect(
        target.query("SELECT id FROM fixture.link_members"),
      ).resolves.toStrictEqual([]);
      await expect(
        target.query("SELECT id FROM fixture.link_categories"),
      ).resolves.toStrictEqual([]);
      await expect(merge(tables)).resolves.toStrictEqual(dry);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a new row whose id another target row holds, naming the table",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.link_slugs VALUES ($1, 'new')", [
        MEMBER,
      ]);
      await target.query("INSERT INTO fixture.link_slugs VALUES ($1, 'old')", [
        MEMBER,
      ]);

      await expect(merge(["fixture.link_slugs"])).rejects.toThrow(
        /Cannot merge fixture\.link_slugs.*primary keys/su,
      );
      await expect(
        target.query("SELECT code FROM fixture.link_slugs"),
      ).resolves.toStrictEqual([{ code: "old" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a source row whose id a target row of another natural key holds, when the row matches another target row",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.link_serials VALUES (1, 'a')");
      await target.query(
        "INSERT INTO fixture.link_serials VALUES (1, 'b'), (2, 'a')",
      );

      const results = await merge(["fixture.link_serials"]);

      expect(results).toStrictEqual([
        { inserted: 0, table: "fixture.link_serials", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id, code FROM fixture.link_serials ORDER BY id"),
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
        "fixture.link_owner_notes",
        "fixture.link_owners",
      ]).catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(PostgresMergeError);
      expect(String(failure)).toMatch(
        /fixture\.link_owner_notes.*link_owner_notes_owner_id_owner_code_fkey.*fixture\.link_owners/su,
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies a composite foreign key to a merged parent whose primary key is composite",
    async () => {
      expect.hasAssertions();

      await source.query("INSERT INTO fixture.link_pairs VALUES (1, 2)");
      await source.query(
        "INSERT INTO fixture.link_pair_children VALUES (7, 1, 2)",
      );

      const results = await merge([
        "fixture.link_pair_children",
        "fixture.link_pairs",
      ]);

      expect(results.map(({ inserted }) => inserted)).toStrictEqual([1, 1]);
      await expect(
        target.query("SELECT id, a, b FROM fixture.link_pair_children"),
      ).resolves.toStrictEqual([{ a: 1, b: 2, id: 7 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies a composite foreign key to a parent that is not merged and has no id map",
    async () => {
      expect.hasAssertions();

      for (const database of [source, target]) {
        await database.query("INSERT INTO fixture.link_pairs VALUES (1, 2)");
      }
      await source.query(
        "INSERT INTO fixture.link_pair_children VALUES (7, 1, 2)",
      );

      await merge(["fixture.link_pair_children"]);

      await expect(
        target.query("SELECT id, a, b FROM fixture.link_pair_children"),
      ).resolves.toStrictEqual([{ a: 1, b: 2, id: 7 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "lands a child under a parent that the same merge inserts",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.link_parents VALUES ($1, 'new')",
        [SOURCE_PARENT],
      );
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [MEMBER, SOURCE_PARENT],
      );

      await merge(["fixture.link_members", "fixture.link_parents"]);

      await expect(
        target.query("SELECT parent_id FROM fixture.link_members"),
      ).resolves.toStrictEqual([{ parent_id: SOURCE_PARENT }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "translates every child of a parent merged across several pages",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $3, 'a'), ($2, $3, 'b'), ('019a0000-0000-7000-8000-0000000000a3', $3, 'c')",
        [MEMBER, OTHER, SOURCE_PARENT],
      );

      const results = await merge(
        ["fixture.link_members", "fixture.link_parents"],
        {
          pageRows: 1,
        },
      );

      expect(results.at(-1)?.inserted).toBe(3);
      await expect(
        target.query("SELECT DISTINCT parent_id FROM fixture.link_members"),
      ).resolves.toStrictEqual([{ parent_id: TARGET_PARENT }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "overwrites a live target row with a soft-deleted source row",
    async () => {
      expect.hasAssertions();

      await seedParents();
      await source.query(
        "INSERT INTO fixture.link_members (id, parent_id, name, deleted_at) VALUES ($1, $2, 'ada', '2026-02-02T00:00:00Z')",
        [MEMBER, SOURCE_PARENT],
      );
      await target.query(
        "INSERT INTO fixture.link_members (id, parent_id, name) VALUES ($1, $2, 'ada')",
        [OTHER, TARGET_PARENT],
      );

      await merge(["fixture.link_members", "fixture.link_parents"]);

      await expect(
        target.query(
          "SELECT deleted_at IS NOT NULL AS deleted FROM fixture.link_members",
        ),
      ).resolves.toStrictEqual([{ deleted: true }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges a self-reference inside the natural key whose parent is on the same page",
    async () => {
      expect.hasAssertions();

      const root = "019a0000-0000-7000-8000-0000000000c1";
      const leaf = "019a0000-0000-7000-8000-0000000000c2";
      await source.query(
        "INSERT INTO fixture.link_nodes VALUES ($1, 'a-root', NULL), ($2, 'b-leaf', $1)",
        [root, leaf],
      );

      const results = await merge(["fixture.link_nodes"], { pageRows: 2 });

      expect(results).toStrictEqual([
        { inserted: 2, table: "fixture.link_nodes", updated: 0 },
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
      "INSERT INTO fixture.link_metrics (id, name) VALUES ($1, 'm')",
      [metric],
    );
    await database.query(
      "INSERT INTO fixture.link_exprs (id, metric_id, kind) VALUES ($1, $2, 'metric')",
      [expression, metric],
    );
    await database.query(
      "UPDATE fixture.link_metrics SET expression_id = $1 WHERE id = $2",
      [expression, metric],
    );
  }

  const CYCLE_TABLES = ["fixture.link_exprs", "fixture.link_metrics"];
  const SOURCE_IDS = [SOURCE_PARENT, SOURCE_TAG] as const;
  const TARGET_IDS = [TARGET_PARENT, TARGET_TAG] as const;

  it(
    "merges a nullable foreign-key cycle between two selected tables into an empty target",
    async () => {
      expect.hasAssertions();

      await seedCycle(source, SOURCE_IDS);

      const dry = await merge(CYCLE_TABLES, { dryRun: true });
      const results = await merge(CYCLE_TABLES);

      expect(results).toStrictEqual(dry);
      expect(results).toStrictEqual([
        { inserted: 1, table: "fixture.link_metrics", updated: 0 },
        { inserted: 1, table: "fixture.link_exprs", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id, expression_id FROM fixture.link_metrics"),
      ).resolves.toStrictEqual([
        { expression_id: SOURCE_TAG, id: SOURCE_PARENT },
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
        { inserted: 0, table: "fixture.link_metrics", updated: 0 },
        { inserted: 0, table: "fixture.link_exprs", updated: 0 },
      ]);
      await expect(
        target.query("SELECT id, expression_id FROM fixture.link_metrics"),
      ).resolves.toStrictEqual([
        { expression_id: targetIds[1], id: targetIds[0] },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "breaks a cycle at the key no check constraint reads",
    async () => {
      expect.hasAssertions();

      await source.query(
        "INSERT INTO fixture.link_formulas (id, name) VALUES ($1, 'f')",
        [SOURCE_PARENT],
      );
      await source.query(
        "INSERT INTO fixture.link_terms (id, formula_id, kind) VALUES ($1, $2, 'formula')",
        [SOURCE_TAG, SOURCE_PARENT],
      );
      await source.query("UPDATE fixture.link_formulas SET root_id = $1", [
        SOURCE_TAG,
      ]);
      await target.query(
        "INSERT INTO fixture.link_formulas (id, name) VALUES ($1, 'f')",
        [TARGET_PARENT],
      );

      await merge(["fixture.link_terms", "fixture.link_formulas"]);

      await expect(
        target.query("SELECT id, root_id FROM fixture.link_formulas"),
      ).resolves.toStrictEqual([{ id: TARGET_PARENT, root_id: SOURCE_TAG }]);
      await expect(
        target.query("SELECT formula_id FROM fixture.link_terms"),
      ).resolves.toStrictEqual([{ formula_id: TARGET_PARENT }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a cycle whose every foreign key is required, naming the table and key",
    async () => {
      expect.hasAssertions();

      await source.query(
        "WITH a AS (INSERT INTO fixture.link_cycle_a VALUES ($1, 'a', $2)) INSERT INTO fixture.link_cycle_b VALUES ($2, 'b', $1)",
        [SOURCE_PARENT, SOURCE_TAG],
      );

      await expect(
        merge(["fixture.link_cycle_a", "fixture.link_cycle_b"]),
      ).rejects.toThrow(/fixture\.link_cycle_[ab].*foreign key [ab]_id/su);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
