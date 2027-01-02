import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { connectDataSource } from "../../../../../../../../../testing/fixtures/fixture-persistence";
import { startPostgresContainer } from "../../../../../../../../../testing/postgres-container/postgres-container.utilities";

import { PostgresqlNormalizationCatalogService } from "./postgresql-normalization-catalog.service";

import type { StartedPostgresContainer } from "../../../../../../../../../testing/postgres-container/postgres-container.types";
import type { PostgresQuery } from "../../../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCatalog,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";
import type { DataSource } from "typeorm";

const SCHEMA = [
  'CREATE TABLE fixture."Parents" ("Id" int PRIMARY KEY, code text NOT NULL UNIQUE DEFERRABLE INITIALLY DEFERRED, "Label" text)',
  `CREATE TABLE fixture.keys (
    first int, second int, plain int NOT NULL, optional int, shared int, repeated int NOT NULL, total int GENERATED ALWAYS AS (first + second) STORED,
    PRIMARY KEY (first, second)
  )`,
  "COMMENT ON COLUMN fixture.keys.total IS 'derived from first and second'",
  "CREATE UNIQUE INDEX keys_included ON fixture.keys (plain) INCLUDE (optional)",
  "CREATE UNIQUE INDEX keys_covering ON fixture.keys (plain) INCLUDE (repeated)",
  "CREATE UNIQUE INDEX keys_again ON fixture.keys (plain)",
  "CREATE UNIQUE INDEX keys_partial ON fixture.keys (shared) WHERE shared > 0",
  "CREATE UNIQUE INDEX keys_partial_required ON fixture.keys (first) WHERE first > 0",
  "CREATE UNIQUE INDEX keys_expression ON fixture.keys ((plain + 1))",
  "CREATE UNIQUE INDEX keys_mixed ON fixture.keys (second, (second + 1))",
  "CREATE UNIQUE INDEX keys_nullable ON fixture.keys (optional)",
  "CREATE UNIQUE INDEX keys_nulls_equal ON fixture.keys (shared) NULLS NOT DISTINCT",
  "INSERT INTO fixture.keys (first, second, plain, shared, repeated) VALUES (1, 1, 1, 1, 0), (2, 2, 2, 2, 0)",
  'CREATE TABLE fixture.children (parent_id int REFERENCES fixture."Parents", first int, second int, FOREIGN KEY (second, first) REFERENCES fixture.keys (first, second))',
  "CREATE TABLE fixture.events (id int PRIMARY KEY) PARTITION BY RANGE (id)",
  "CREATE TABLE fixture.events_low PARTITION OF fixture.events FOR VALUES FROM (0) TO (100)",
  "INSERT INTO fixture.events VALUES (1), (2)",
  "ANALYZE fixture.events",
  'CREATE VIEW fixture.seen AS SELECT "Id" FROM fixture."Parents"',
  'CREATE MATERIALIZED VIEW fixture.stored AS SELECT "Id" FROM fixture."Parents"',
  "CREATE TABLE fixture.lake (id int) USING ducklake",
  "CREATE TABLE fixture.secret (id int, label text)",
  "REVOKE SELECT ON fixture.secret FROM fixture_username",
  "GRANT SELECT (id) ON fixture.secret TO fixture_username",
  "CREATE TABLE fixture.typeorm_metadata (type text, value text)",
  "CREATE TABLE fixture.guarded (id int)",
  "ALTER TABLE fixture.guarded ENABLE ROW LEVEL SECURITY",
  "ALTER TABLE fixture.guarded FORCE ROW LEVEL SECURITY",
];

describe(PostgresqlNormalizationCatalogService, () => {
  const service = new PostgresqlNormalizationCatalogService();
  let container: StartedPostgresContainer;
  let dataSource: DataSource;
  let catalog: PostgresNormalizationCatalog;
  let concurrentBuild: PromiseSettledResult<unknown> | undefined;

  const query: PostgresQuery = async (sql, parameters = []) =>
    dataSource.query(sql, [...parameters]);

  const table = (name: string): PostgresNormalizationTable | undefined =>
    catalog.tables.find((candidate) => candidate.name === name);

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    dataSource = await connectDataSource(container.connection);
    for (const statement of SCHEMA) await dataSource.query(statement);
    // A concurrent build over duplicates fails and leaves an invalid index.
    [concurrentBuild] = await Promise.allSettled([
      dataSource.query(
        "CREATE UNIQUE INDEX CONCURRENTLY keys_invalid ON fixture.keys (repeated)",
      ),
    ]);
    catalog = await service.read(query, ["fixture"]);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await container.stop();
  });

  it("keeps only whole-table, valid unique keys over plain columns", () => {
    // The failed build leaves an invalid index behind.
    expect(concurrentBuild?.status).toBe("rejected");
    expect(table("fixture.keys")?.primaryKey).toStrictEqual([
      "first",
      "second",
    ]);
    expect(table("fixture.keys")?.uniqueKeys).toStrictEqual([
      ["first", "second"],
      ["plain"],
      ["shared"],
    ]);
  });

  it("returns mixed-case names as stored, with a deferred key", () => {
    expect(table("fixture.Parents")).toStrictEqual({
      columns: [
        { generated: false, name: "Id", nullable: false, type: "integer" },
        { generated: false, name: "code", nullable: false, type: "text" },
        { generated: false, name: "Label", nullable: true, type: "text" },
      ],
      estimatedRows: 0,
      foreignKeys: [],
      name: "fixture.Parents",
      primaryKey: ["Id"],
      uniqueKeys: [["Id"], ["code"]],
    });
  });

  it("marks a generated column and reads its comment", () => {
    expect(table("fixture.keys")?.columns.at(-1)).toStrictEqual({
      comment: "derived from first and second",
      generated: true,
      name: "total",
      nullable: true,
      type: "integer",
    });
  });

  it("pairs each foreign key's columns in the declared order", () => {
    expect(table("fixture.children")?.foreignKeys).toStrictEqual([
      {
        columns: ["parent_id"],
        referencedColumns: ["Id"],
        referencedTable: "fixture.Parents",
      },
      {
        columns: ["second", "first"],
        referencedColumns: ["first", "second"],
        referencedTable: "fixture.keys",
      },
    ]);
  });

  it("reads a partitioned table once, counting its partitions' rows", () => {
    expect(table("fixture.events")?.estimatedRows).toBe(2);
    expect(table("fixture.events_low")).toBeUndefined();
  });

  it("leaves TypeORM's own tables out, without a word", () => {
    const names = [
      ...catalog.skipped.map((entry) => entry.table),
      ...catalog.tables.map(({ name }) => name),
    ];

    expect(names).toContain("fixture.keys");
    expect(names).not.toContain("fixture.migrations");
    expect(names).not.toContain("fixture.typeorm_metadata");
  });

  it("lists what it cannot test, with the reason", () => {
    expect(catalog.skipped).toStrictEqual([
      {
        reason: "row security may hide rows from the login",
        table: "fixture.guarded",
      },
      { reason: "a DuckLake table", table: "fixture.lake" },
      { reason: "the login may not read all of it", table: "fixture.secret" },
      { reason: "a view", table: "fixture.seen" },
      { reason: "a materialized view", table: "fixture.stored" },
    ]);
  });

  it("skips the tables of a schema with a dot in its name", async () => {
    expect.hasAssertions();

    await dataSource.query('CREATE SCHEMA "fixture.v2"');
    await dataSource.query(
      'CREATE TABLE "fixture.v2".items (id int PRIMARY KEY, label text)',
    );
    const { skipped } = await service.read(query);
    await dataSource.query('DROP SCHEMA "fixture.v2" CASCADE');

    expect(skipped).toContainEqual({
      reason: "a schema with a dot in its name",
      table: "fixture.v2.items",
    });
  });

  it("leaves system and extension schemas out when none is named", async () => {
    expect.hasAssertions();

    await expect(service.read(query)).resolves.toStrictEqual(catalog);
  });
});
