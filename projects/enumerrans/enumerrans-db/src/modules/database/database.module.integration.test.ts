import { readFileSync } from "node:fs";
import path from "node:path";

import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createDataSource } from "@codebase/persistence";
import {
  startDatabaseTestingModule,
  startPostgresContainer,
} from "@codebase/persistence/testing";

import { describeSchema } from "../../../testing/schema-description.utilities";

import {
  DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { Tag } from "./modules/catalog/catalog.entities";
import { AliquotEdge, NumberEntity } from "./modules/numbers/numbers.entities";

import type {
  DatabaseTestingModule,
  StartedPostgresContainer,
} from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { Repository } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const MIGRATIONS_DIRECTORY = path.join(
  import.meta.dirname,
  "../../../migrations",
);

/** The record of a database the old migrations built, and nothing newer. */
const RECORDED = [
  "Migration1797114638828",
  "Migration1797144194559",
  "Migration1797200000000",
  "Migration1798004906293",
];

/** What an application applies to that database, in order. */
const PENDING = [
  "Migration1797200000001",
  "Migration1798022796364",
  "Migration1798039131618",
  "Migration1798856934000",
  "Migration1798860600000",
];

/** Every table the drop migration removes. */
const DROPPED_TABLES = [
  "filters",
  "group_edges",
  "group_oeis_sequences",
  "groups",
];

/** Tables the upgrade must leave unchanged. */
const KEPT_TABLES = [
  "aliquot_edges",
  "divisor_edges",
  "measures",
  "metric_expressions",
  "metric_expressions_closure",
  "metrics",
  "number_tags",
  "numbers",
  "oeis_sequences",
  "tag_edges",
  "tag_oeis_sequences",
  "tags",
];

/** Rows for the tables kept and dropped. */
const OLD_ROWS = `
  insert into numbers (value, abundancy, abundancy_denominator, abundancy_numerator, aliquot_sum,
      bi_unitary_divisor_sum, divisor_count, divisor_sum, infinitary_divisor_sum, quasi_aliquot_sum,
      unitary_aliquot_sum, unitary_divisor_count, unitary_divisor_sum)
    select n, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1 from generate_series(1, 3) as n;
  insert into tags (name, note, slug) values ('Top', 'A tag.', 'top'), ('Low', 'A tag.', 'low');
  insert into tag_edges (source_node, target_node)
    select t.id, l.id from tags as t, tags as l where t.slug = 'top' and l.slug = 'low';
  insert into number_tags (value, tag_id) select n, id from tags, generate_series(1, 3) as n;
  insert into oeis_sequences (id, name, note) values ('A000040', 'Primes', 'A sequence.');
  insert into tag_oeis_sequences (oeis_sequence_id, tag_id) select 'A000040', id from tags;
  insert into divisor_edges (source, target) values (2, 1);
  insert into aliquot_edges (kind, source, target) values ('aliquot', 2, 1);
  insert into measures (name, note, slug, icon, unit) values ('Count', 'A measure.', 'count', 'hash', 'count');
  insert into metric_expressions (kind, measure_id, position, path) select 'measure', id, 0, 'count' from measures;
  insert into metric_expressions_closure select id, id from metric_expressions;
  insert into metrics (name, note, slug, icon, unit, expression_id) select 'M', 'A metric.', 'm', 'hash', 'count', id from metric_expressions;
  insert into groups (name, note, slug, kind, tag_id) select 'By', 'A group.', 'by', 'tag', id from tags where slug = 'top';
  insert into groups (name, note, slug, kind) values ('Coarse', 'A group.', 'coarse', 'tag');
  insert into group_edges (source_node, target_node)
    select f.id, c.id from groups as f, groups as c where f.slug = 'by' and c.slug = 'coarse';
  insert into group_oeis_sequences (group_id, oeis_sequence_id) select id, 'A000040' from groups;
  insert into filters (group_id, slug, value, count, numbers) select id, 'one', 1, 1, '' from groups`;

describe("enumerrans database", () => {
  let database: DatabaseTestingModule;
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

  const edge = async (source: string, target: string): Promise<unknown> =>
    database.dataSource.query(
      `insert into tag_edges (source_node, target_node) values ($1, $2)`,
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
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
    });
    numbers = database.repository(NumberEntity);
    tags = database.repository(Tag);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("runs its migrations as the project role where roaringbitmap is not available", async () => {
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
      database.dataSource.query<unknown[]>(
        "select from pg_available_extensions where name = 'roaringbitmap'",
      ),
    ).resolves.toStrictEqual([]);
  });

  it("matches the entities exactly, so a later migration:generate has nothing to add", async () => {
    expect.hasAssertions();

    const { upQueries } = await database.dataSource.driver
      .createSchemaBuilder()
      .log();

    expect(upQueries.map(({ query }) => query)).toStrictEqual([]);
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
    await edge(top.id, middle.id);

    await expect(edge(middle.id, top.id)).rejects.toThrow(/cyclic/u);
  });

  it("rejects a tag edge to a sibling with the same name", async () => {
    expect.hasAssertions();

    const parent = await tags.save(tag("sibling-parent"));
    const first = await tags.save(tag("sibling-first", "Same"));
    const second = await tags.save(tag("sibling-second"));
    await edge(parent.id, first.id);
    await tags.update(second.id, { name: "Same" });

    await expect(edge(parent.id, second.id)).rejects.toThrow(/sibling/u);
  });

  it("rejects a second root tag with the same name", async () => {
    expect.hasAssertions();

    await expect(
      tags.save([tag("root-a", "Twin"), tag("root-b", "Twin")]),
    ).rejects.toThrow(/another root/u);
  });

  it("migrates down to TypeORM's own tables and up again", async () => {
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

      // TypeORM's record of the view: `down` leaves the table it created.
      expect(down).toStrictEqual(["migrations", "typeorm_metadata"]);
      expect(after).toStrictEqual(before);
    } finally {
      await migrator.destroy();
    }
  });

  it("moves only the powers of ten between the magnitudes, and back", async () => {
    expect.hasAssertions();

    const migrator = createMigrator();
    const magnitudes = "Migration1798856934000";
    /** Each number with the magnitude tag it carries. */
    const grouped = async (): Promise<Record<string, string>> => {
      const rows = await migrator.query<{ slug: string; value: string }[]>(
        `select link.value::text as value, tag.slug from number_tags as link
         join tags as tag on tag.id = link.tag_id
         join tag_edges as edge on edge.target_node = tag.id
         join tags as parent on parent.id = edge.source_node
         where parent.slug = 'magnitude'`,
      );

      return Object.fromEntries(rows.map(({ slug, value }) => [value, slug]));
    };
    const before = {
      "1": "magnitude-1-10",
      "10": "magnitude-1-10",
      "11": "magnitude-11-100",
      "100": "magnitude-11-100",
      "1000": "magnitude-101-1000",
      "10000": "magnitude-1001-10000",
      "100000": "magnitude-10001-100000",
      "999999": "magnitude-100001-1000000",
      "1000000": "magnitude-100001-1000000",
    };

    await migrator.initialize();
    try {
      for (const { name } of migrator.migrations.toReversed()) {
        await migrator.undoLastMigration();
        if (name === magnitudes) break;
      }
      const magnitude = await tags.save(tag("magnitude"));
      const saved = await tags.save(
        [...new Set(Object.values(before))].map((slug) => tag(slug)),
      );
      for (const { id, slug } of saved) {
        await edge(magnitude.id, id);
        await migrator.query(
          "insert into number_tags (value, tag_id) select unnest($1::bigint[]), $2",
          [
            Object.entries(before).flatMap(([value, held]) =>
              held === slug ? [value] : [],
            ),
            id,
          ],
        );
      }

      await migrator.runMigrations();

      await expect(grouped()).resolves.toStrictEqual({
        "1": "magnitude-1-9",
        "10": "magnitude-10-99",
        "11": "magnitude-10-99",
        "100": "magnitude-100-999",
        "1000": "magnitude-1000-9999",
        "10000": "magnitude-10000-99999",
        "100000": "magnitude-100000-999999",
        "999999": "magnitude-100000-999999",
        "1000000": "magnitude-1000000-9999999",
      });

      for (const { name } of migrator.migrations.toReversed()) {
        await migrator.undoLastMigration();
        if (name === magnitudes) break;
      }

      await expect(grouped()).resolves.toStrictEqual(before);

      await migrator.query("delete from tags where slug like 'magnitude%'");
      await migrator.runMigrations();
    } finally {
      await migrator.destroy();
    }
  });

  it("fills the old magnitudes' columns again when their drop is reverted", async () => {
    expect.hasAssertions();

    const migrator = createMigrator();
    const held = await tags.save(tag("magnitude-10-99"));
    await numbers.save(number("11"));
    await migrator.initialize();
    try {
      await migrator.query(
        "insert into number_tags (value, tag_id) values (11, $1)",
        [held.id],
      );
      await migrator.undoLastMigration();

      await expect(
        migrator.query<Record<string, boolean>[]>(
          `select magnitude_1_10, magnitude_11_100, magnitude_10_99
           from enumerrans_analytical.numbers_source where value = 11`,
        ),
      ).resolves.toStrictEqual([
        {
          magnitude_1_10: false,
          magnitude_10_99: true,
          magnitude_11_100: true,
        },
      ]);
    } finally {
      await migrator.runMigrations();
      await migrator.query("delete from tags where id = $1", [held.id]);
      await migrator.query("delete from numbers where value = 11");
      await migrator.destroy();
    }
  });

  describe("over an empty database", () => {
    let container: StartedPostgresContainer;
    let application: TestingModule;

    beforeAll(async () => {
      container = await startPostgresContainer({
        migrations: [],
        project: "enumerrans",
      });
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await application.close();
      vi.unstubAllEnvs();
      await container.stop();
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    it(
      "applies every migration as an application does, in one transaction",
      async () => {
        expect.hasAssertions();

        for (const [name, value] of Object.entries(container.environment)) {
          vi.stubEnv(name, value);
        }
        application = await Test.createTestingModule({
          imports: [
            ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
            DatabaseModule,
          ],
        }).compile();

        await expect(
          application
            .get(DataSource)
            .query<{ count: number }[]>(
              "select count(*)::int as count from migrations",
            ),
        ).resolves.toStrictEqual([{ count: await countMigrationFiles() }]);
      },
      CONTAINER_TIMEOUT_MILLISECONDS,
    );
  });

  describe("over a database the old migrations built", () => {
    let container: StartedPostgresContainer;
    let old: DataSource;
    let before: string[];
    let application: TestingModule;
    let upgraded: DataSource;

    /** Every row of every kept table, as JSON, in a stable order. */
    const rows = async (): Promise<string[]> => {
      const found = await old.query<{ row: string }[]>(
        `${KEPT_TABLES.map(
          (table) =>
            `select '${table} ' || to_jsonb(t)::text as row from ${table} as t`,
        ).join(" union all ")} order by row`,
      );

      return found.map(({ row }) => row);
    };

    /** Which of the dropped tables and group functions the database holds. */
    const groupObjects = async (): Promise<string[]> => {
      const found = await old.query<{ name: string }[]>(
        `select relname as name from pg_class
           where relnamespace = 'enumerrans'::regnamespace and relname = any($1)
         union all select proname from pg_proc
           where pronamespace = 'enumerrans'::regnamespace and proname = 'group_edges_guard'
         order by name`,
        [DROPPED_TABLES],
      );

      return found.map(({ name }) => name);
    };

    const recorded = async (): Promise<string[]> => {
      const found = await old.query<{ name: string }[]>(
        "select name from migrations order by id",
      );

      return found.map(({ name }) => name);
    };

    beforeAll(async () => {
      container = await startPostgresContainer({
        migrations: [],
        project: "enumerrans",
      });
      old = createDataSource(
        {
          entities: [],
          migrations: [
            path.join(MIGRATIONS_DIRECTORY, "1798004906293-migration.ts"),
          ],
          project: "enumerrans",
        },
        container.environment,
      );
      await old.initialize();
      await old.query(
        readFileSync(
          path.join(
            import.meta.dirname,
            "../../../testing/fixtures/replaced-migrations.sql",
          ),
          "utf8",
        ),
      );
      await old.runMigrations({ transaction: "each" });
      await old.query(OLD_ROWS);
      before = await rows();

      // Started as an application starts, which applies the pending migrations.
      for (const [name, value] of Object.entries(container.environment)) {
        vi.stubEnv(name, value);
      }
      application = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
          DatabaseModule,
        ],
      }).compile();
      upgraded = application.get(DataSource);
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await application.close();
      vi.unstubAllEnvs();
      await old.destroy();
      await container.stop();
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    it("runs the baseline, though older than the last recorded, then the drop", async () => {
      expect.hasAssertions();

      await expect(recorded()).resolves.toStrictEqual([
        ...RECORDED,
        ...PENDING,
      ]);
    });

    it("keeps every number, tag and link, and drops the group and filter tables", async () => {
      expect.hasAssertions();

      // A kept table the upgrade could empty unnoticed has no rows here.
      expect(
        [...new Set(before.map((row) => row.split(" ")[0]))].toSorted(),
      ).toStrictEqual(KEPT_TABLES);
      await expect(rows()).resolves.toStrictEqual(before);
      await expect(groupObjects()).resolves.toStrictEqual([]);
    });

    it("ends in the schema a fresh database ends in", async () => {
      expect.hasAssertions();

      await expect(describeSchema(upgraded)).resolves.toStrictEqual(
        await describeSchema(database.dataSource),
      );
    });

    it("reverts to empty group and filter tables beside the same rows, and drops them again", async () => {
      expect.hasAssertions();

      const migrator = createDataSource(
        {
          entities: [],
          migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
          project: "enumerrans",
        },
        container.environment,
      );
      await migrator.initialize();
      try {
        for (const _migration of PENDING) {
          await migrator.undoLastMigration();
        }

        await expect(recorded()).resolves.toStrictEqual(RECORDED);
        await expect(rows()).resolves.toStrictEqual(before);
        await expect(groupObjects()).resolves.toStrictEqual(
          [...DROPPED_TABLES, "group_edges_guard"].toSorted(),
        );

        await migrator.runMigrations();
      } finally {
        await migrator.destroy();
      }

      await expect(rows()).resolves.toStrictEqual(before);
      await expect(groupObjects()).resolves.toStrictEqual([]);
    });

    // Last, since it leaves the database half migrated.
    it("refuses a database that never ran the last replaced migration", async () => {
      expect.hasAssertions();

      await old.query(
        `alter table metric_expressions drop column path;
         delete from migrations where name in ('Migration1797200000000', 'Migration1797200000001')`,
      );
      const migrator = createDataSource(
        {
          entities: [],
          migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
          project: "enumerrans",
        },
        container.environment,
      );
      await migrator.initialize();
      try {
        await expect(migrator.runMigrations()).rejects.toThrow(
          /metric_expressions\.path is missing.*rebuilt/u,
        );
      } finally {
        await migrator.destroy();
      }

      await expect(recorded()).resolves.not.toContain("Migration1797200000001");
    });
  });
});
