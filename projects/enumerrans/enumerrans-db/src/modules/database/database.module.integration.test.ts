import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createDataSource } from "@codebase/persistence";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { Group, Tag } from "./modules/catalog/catalog.entities";
import { Filter } from "./modules/filters/filters.entities";
import { AliquotEdge, NumberEntity } from "./modules/numbers/numbers.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Repository } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe("enumerrans database", () => {
  let database: DatabaseTestingModule;
  let filters: Repository<Filter>;
  let groups: Repository<Group>;
  let numbers: Repository<NumberEntity>;
  let tags: Repository<Tag>;

  const number = (value: string): NumberEntity =>
    Object.assign(new NumberEntity(), {
      abundancy: 2,
      abundancyDenominator: "1",
      abundancyNumerator: "2",
      aliquotLength: 1,
      aliquotSum: "6",
      biUnitaryDivisorSum: "12",
      divisorCount: 4,
      divisorSum: "12",
      infinitaryDivisorSum: "12",
      quasiAliquotLength: 1,
      quasiAliquotSum: "5",
      unitaryAliquotSum: "6",
      unitaryDivisorCount: 4,
      unitaryDivisorSum: "12",
      value,
    });

  const tag = (slug: string, name = slug): Tag =>
    Object.assign(new Tag(), { name, note: "A tag.", rank: 1, slug });

  const group = (slug: string, name = slug): Group =>
    Object.assign(new Group(), {
      field: "divisor_count",
      kind: "field-value",
      name,
      note: "A group.",
      rank: 1,
      slug,
    });

  const edge = async (
    table: "group_edges" | "tag_edges",
    source: string,
    target: string,
  ): Promise<unknown> =>
    database.dataSource.query(
      `insert into ${table} (source_node, target_node) values ($1, $2)`,
      [source, target],
    );

  /** A data source that reads the migration files without running them. */
  const createMigrator = (): DataSource =>
    createDataSource(
      {
        entities: [...DATABASE_ENTITIES],
        migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
        project: "enumerrans",
      },
      database.container.environment,
    );

  /** How many migration files the project holds, as TypeORM loads them. */
  const countMigrationFiles = async (): Promise<number> => {
    const migrator = createMigrator();
    await migrator.initialize();
    try {
      return migrator.migrations.length;
    } finally {
      await migrator.destroy();
    }
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["roaringbitmap"],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
    });
    filters = database.repository(Filter);
    groups = database.repository(Group);
    numbers = database.repository(NumberEntity);
    tags = database.repository(Tag);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("runs its migrations as the project role on a database whose superuser created roaringbitmap", async () => {
    expect.hasAssertions();

    const applied = await countMigrationFiles();

    expect(applied).toBeGreaterThan(0);
    // The module itself carries the migrations, so an application applies them at start.
    expect(database.dataSource.migrations).toHaveLength(applied);
    await expect(
      database.dataSource.query<{ count: number }[]>(
        "select count(*)::int as count from migrations",
      ),
    ).resolves.toStrictEqual([{ count: applied }]);
    await expect(
      database.dataSource.query<{ search_path: string }[]>("show search_path"),
    ).resolves.toStrictEqual([{ search_path: "enumerrans" }]);
    await expect(
      database.dataSource.query<{ cardinality: number }[]>(
        "select rb_cardinality(rb_build('{1}'))::int as cardinality",
      ),
    ).resolves.toStrictEqual([{ cardinality: 1 }]);
    await expect(
      database.dataSource.query<{ rolsuper: boolean }[]>(
        "SELECT r.rolsuper FROM pg_extension e JOIN pg_roles r ON r.oid = e.extowner WHERE e.extname = 'roaringbitmap'",
      ),
    ).resolves.toStrictEqual([{ rolsuper: true }]);
  });

  it("finds its tables and functions by bare name without the search_path startup parameter, as behind PgBouncer", async () => {
    expect.hasAssertions();

    const { connection } = database.container;
    const pooled = new DataSource({
      database: connection.database,
      host: connection.host,
      password: connection.password,
      port: connection.port,
      type: "postgres",
      username: connection.username,
    });
    await pooled.initialize();

    try {
      await expect(
        pooled.query<{ cardinality: number }[]>(
          "select rb_cardinality(rb_build('{1}'))::int as cardinality from (select count(*) from groups) counted",
        ),
      ).resolves.toStrictEqual([{ cardinality: 1 }]);
    } finally {
      await pooled.destroy();
    }
  });

  it("matches the entities exactly, so a later migration:generate has nothing to add", async () => {
    expect.hasAssertions();

    const { upQueries } = await database.dataSource.driver
      .createSchemaBuilder()
      .log();

    expect(upQueries.map(({ query }) => query)).toStrictEqual([]);
  });

  it("rejects a second filter with the same group, tag, value and start, with nulls equal", async () => {
    expect.hasAssertions();

    const pinned = await groups.save(group("by-divisor-count"));
    const filter = (slug: string, value: number): Filter =>
      Object.assign(new Filter(), {
        count: "1",
        groupId: pinned.id,
        numbers: "{6}",
        slug,
        value,
      });

    await filters.save(filter("four", 4));
    await filters.save(filter("six", 6));

    await expect(filters.save(filter("four-again", 4))).rejects.toThrow(
      /filters_natural_key/u,
    );
  });

  it("reads the roaringbitmap a filter holds as text, and writes that text back", async () => {
    expect.hasAssertions();

    const pinned = await groups.save(group("by-abundancy"));
    await database.dataSource.query(
      `insert into filters (group_id, slug, value, count, numbers) values ($1, 'three', 3, 3, rb_build(ARRAY[1,2,3]))`,
      [pinned.id],
    );

    const read = await filters.findOneByOrFail({
      groupId: pinned.id,
      slug: "three",
    });
    await filters.save(
      Object.assign(new Filter(), {
        count: "3",
        groupId: pinned.id,
        numbers: read.numbers,
        slug: "copy",
        value: 30,
      }),
    );
    const copies = await database.dataSource.query<
      { array: number[]; cardinality: number }[]
    >(
      `select rb_to_array(numbers) as array, rb_cardinality(numbers)::int as cardinality from filters where slug = 'copy'`,
    );

    expect(read.numbers).toMatch(/^\\x[\da-f]+$/u);
    expect(copies).toStrictEqual([{ array: [1, 2, 3], cardinality: 3 }]);
  });

  it("accepts an aliquot edge whose target has no numbers row, and one edge of each kind", async () => {
    expect.hasAssertions();

    await numbers.save(number("6"));
    await database.repository(AliquotEdge).insert({
      kind: "aliquot",
      source: "6",
      target: "99999999999",
    });
    await database.repository(AliquotEdge).insert({
      kind: "quasi-aliquot",
      source: "6",
      target: "99999999998",
    });

    await expect(
      database.repository(AliquotEdge).insert({
        kind: "aliquot",
        source: "6",
        target: "5",
      }),
    ).rejects.toThrow(/duplicate key/u);
    await expect(
      database.repository(AliquotEdge).insert({
        kind: "other",
        source: "6",
        target: "5",
      }),
    ).rejects.toThrow(/aliquot_edges_kind/u);
  });

  it("rejects a tag edge that makes a cycle", async () => {
    expect.hasAssertions();

    const top = await tags.save(tag("cycle-top"));
    const middle = await tags.save(tag("cycle-middle"));
    await edge("tag_edges", top.id, middle.id);

    await expect(edge("tag_edges", middle.id, top.id)).rejects.toThrow(
      /cyclic/u,
    );
  });

  it("rejects a tag edge to a sibling with the same name", async () => {
    expect.hasAssertions();

    const parent = await tags.save(tag("sibling-parent"));
    const first = await tags.save(tag("sibling-first", "Same"));
    const second = await tags.save(tag("sibling-second"));
    await edge("tag_edges", parent.id, first.id);
    await tags.update(second.id, { name: "Same" });

    await expect(edge("tag_edges", parent.id, second.id)).rejects.toThrow(
      /sibling/u,
    );
  });

  it("rejects a second root tag with the same name", async () => {
    expect.hasAssertions();

    await expect(
      tags.save([tag("root-a", "Twin"), tag("root-b", "Twin")]),
    ).rejects.toThrow(/another root/u);
  });

  it("rejects a group edge that makes a cycle", async () => {
    expect.hasAssertions();

    const finer = await groups.save(group("cycle-finer"));
    const coarser = await groups.save(group("cycle-coarser"));
    await edge("group_edges", finer.id, coarser.id);

    await expect(edge("group_edges", coarser.id, finer.id)).rejects.toThrow(
      /cyclic/u,
    );
  });

  it("rejects a group edge to a sibling with the same name", async () => {
    expect.hasAssertions();

    const coarser = await groups.save(group("sibling-coarser"));
    const first = await groups.save(group("sibling-finer-a", "Twin"));
    const second = await groups.save(group("sibling-finer-b", "Twin"));
    await edge("group_edges", first.id, coarser.id);

    await expect(edge("group_edges", second.id, coarser.id)).rejects.toThrow(
      /sibling/u,
    );
  });

  it("migrates down to the extension alone and up again", async () => {
    expect.hasAssertions();

    const migrator = createMigrator();
    const tables = async (): Promise<string[]> => {
      const rows = await migrator.query<{ name: string }[]>(
        `select table_name as name from information_schema.tables where table_schema = $1 order by table_name`,
        [database.container.connection.schema],
      );

      return rows.map(({ name }) => name);
    };

    await migrator.initialize();
    try {
      const before = await tables();
      for (const _migration of migrator.migrations) {
        await migrator.undoLastMigration();
      }
      const down = await tables();
      await migrator.runMigrations();
      const after = await tables();

      expect(down).toStrictEqual(["migrations"]);
      expect(after).toStrictEqual(before);
    } finally {
      await migrator.destroy();
    }
  });
});
