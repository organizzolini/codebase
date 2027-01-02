import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  type DatabaseTestingModule,
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { meanderRecord } from "../../../testing/meanders";

import {
  DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { DatabaseService } from "./database.service";
import { Meander } from "./modules/meander/meander.entities";

/** The migration that adds the roots and the value kinds. */
const ROOTS_MIGRATION = "Migration1798219404736";

/** The migration that gathers each letter's turnings under it. */
const LETTERS_MIGRATION = "Migration1798222631561";
const CONSTRAINTS_MIGRATION = "Migration1798857356684";

/** The analytical ingest's job: its database, then its schema. */
const INGEST_JOB = "ingest_analytical_data/meanderaw_testing/meanderaw";

/** The previous shape: slug, rank, section, parent, value. */
type OldRow = [string, number, null | string, null | string, null | number];

/** A row of each kind: shapes, fields, measure, letters, and values. */
const OLD_ROWS: readonly OldRow[] = [
  ["rows", 1, "Size", null, null],
  ["columns", 2, "Size", null, null],
  ["pattern", 3, "Patterns", null, null],
  ["comparison", 4, "Comparisons", null, null],
  ["trait", 5, "Traits", null, null],
  ["beta-count", 6, "Greek", null, null],
  ["dot-count", 7, "Measures", null, null],
  ["ink-point-count", 8, "Measures", null, null],
  ["alef-count", 9, "Arabic", null, null],
  ["unit-columns", 10, "Size", null, null],
  ["rows-3", 0, null, "rows", 3],
  ["arcade", 0, null, "pattern", null],
];

/** Old turning attributes: slug, script, and the counts stored of each. */
const OLD_TURNINGS: readonly [string, string, readonly number[]][] = [
  ["a-southeast-latin-count", "Latin", [1, 2]],
  ["a-southwest-latin-count", "Latin", [1]],
  ["a-northeast-latin-count", "Latin", []],
  ["ain-final-southwest-arabic-count", "Arabic", [3, 2]],
  ["tu-soil-northwest-half-hanzi-count", "Hanzi", [1]],
];

/** Each attribute row's place, as the migration leaves it. */
const PLACES_QUERY = `SELECT attribute.slug, parent.slug AS parent, attribute.rank::int AS rank, attribute.section, attribute.value_type, attribute.default_value
  FROM attributes AS attribute LEFT JOIN attributes AS parent ON parent.id = attribute.parent_id
  WHERE attribute.parent_id IS NOT NULL ORDER BY attribute.slug`;

// 🧪 Tests

/**
 * Boots `DatabaseModule` from configuration alone and proves the migrations
 * build, revert, and rebuild the schema, beside `database.service.integration.test.ts`.
 */
describe(DatabaseService, () => {
  /**
   * Boots the real `DatabaseModule` from configuration alone, the way the CLI
   * does, against a throwaway Postgres container standing in for the local
   * one, migrated by the project's real migrations: the server's address,
   * credentials, database, and schema all arrive as `MEANDERAW_POSTGRES_*`
   * variables, while the unprefixed `POSTGRES_DB` the workspace root's `.env`
   * sets for the shared container's admin login is ignored.
   */
  describe("connection", () => {
    let database: DatabaseTestingModule;

    beforeAll(async () => {
      // 🎯 The workspace root's `.env`, which Nx loads into every task, names
      // the admin login under the unprefixed variable; it must be ignored.
      vi.stubEnv("POSTGRES_DB", "postgres");

      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [Meander],
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
        project: "meanderaw",
      });
    });

    afterAll(async () => {
      await database.close();
      vi.unstubAllEnvs();
    });

    it("writes rows into the meanderaw schema, every column in snake case", async () => {
      await database.module
        .get(DatabaseService)
        .save(meanderRecord({ code: "01x02y0" }));

      const columns: { column_name: string }[] = await database.module
        .get(DataSource)
        .query(
          "SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'meanders' ORDER BY column_name",
          [database.container.connection.schema],
        );

      expect(columns.map((column) => column.column_name)).toStrictEqual([
        "code",
        "columns",
        "created_at",
        "created_by",
        "id",
        "is_hardcoded",
        "lattice",
        "repeats",
        "rows",
        "symmetrical_codes",
        "updated_at",
        "updated_by",
      ]);
      expect(database.container.connection.schema).toBe("meanderaw");
    });

    it("reads back the row it wrote", async () => {
      await expect(
        database.module
          .get(DataSource)
          .getRepository(Meander)
          .findOneByOrFail({ code: "01x02y0" }),
      ).resolves.toMatchObject({ code: "01x02y0", isHardcoded: true });
    });

    it("builds the table by migration alone, never by synchronizing", async () => {
      const migrations: unknown[] = await database.module
        .get(DataSource)
        .query(`SELECT name FROM "meanderaw"."migrations" ORDER BY timestamp`);

      expect(migrations).toStrictEqual([
        { name: "Migration1795470728582" },
        { name: "Migration1796600000000" },
        { name: "Migration1798093295626" },
        { name: "Migration1798163924360" },
        { name: ROOTS_MIGRATION },
        { name: LETTERS_MIGRATION },
        { name: CONSTRAINTS_MIGRATION },
      ]);
    });
  });

  /** The tables the characteristic-dropping migration drops. */
  const DROPPED_TABLES = [
    "aggregate_markers",
    "characteristic_pair_counts",
    "characteristic_shape_counts",
    "characteristic_value_counts",
    "characteristics",
    "meander_characteristics",
    "shape_counts",
  ];

  /** The tables of `meanderaw`'s schema, sorted, read as the migrations leave them. */
  const TABLES_QUERY = `SELECT table_name FROM information_schema.tables WHERE table_schema = 'meanderaw' AND table_name <> 'migrations' ORDER BY table_name`;

  /**
   * Reverts every migration and runs them again over a throwaway Postgres
   * container, so each `down` is proved to undo what its `up` built, and the
   * schema is proved to build from nothing.
   */
  describe("meanderaw-database migrations", () => {
    let database: DatabaseTestingModule;

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [...DATABASE_ENTITIES],
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
        project: "meanderaw",
      });
    });

    afterAll(async () => {
      await database.close();
    });

    it("reverts to an empty schema, one migration at a time, and runs forward again", async () => {
      // The module's own connection runs no migrations, so this one is given them.
      const dataSource = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();

      const tables = [
        { table_name: "attribute_expressions" },
        { table_name: "attribute_expressions_closure" },
        { table_name: "attributes" },
        { table_name: "meander_attributes" },
        { table_name: "meanders" },
      ];

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.toStrictEqual(tables);

      for (const _migration of MEANDERAW_DATABASE_MIGRATIONS) {
        await dataSource.undoLastMigration();
      }

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.toStrictEqual([]);

      await dataSource.runMigrations();

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.toStrictEqual(tables);

      await dataSource.destroy();
    });

    it("recreates the dropped tables empty when their migration reverts", async () => {
      expect.hasAssertions();

      const dataSource = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();

      // Constraints, letters and roots migrations, then the dropping one.
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();

      for (const table of DROPPED_TABLES) {
        await expect(
          dataSource.query<unknown[]>(`SELECT * FROM meanderaw.${table}`),
        ).resolves.toStrictEqual([]);
      }

      await dataSource.runMigrations();

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.not.toContainEqual({
        table_name: "characteristics",
      });

      await dataSource.destroy();
    });

    it("names the natural key of every surrogate-id table, and the renaming migration reverses and reapplies cleanly", async () => {
      expect.hasAssertions();

      const dataSource = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();
      const naturalKeys = async (): Promise<string[]> => {
        const rows = await dataSource.query<{ name: string }[]>(
          String.raw`select indexname as name from pg_indexes where schemaname = current_schema() and indexname like '%\_natural\_key' order by indexname`,
        );
        return rows.map(({ name }) => name);
      };
      const expected = [
        "attribute_expressions_natural_key",
        "attributes_natural_key",
        "meanders_natural_key",
      ];

      await expect(naturalKeys()).resolves.toStrictEqual(expected);

      // Constraints, letters, roots, dropping, attributes, then the renaming one.
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();

      await expect(naturalKeys()).resolves.toStrictEqual([]);

      await dataSource.runMigrations();

      await expect(naturalKeys()).resolves.toStrictEqual(expected);

      await dataSource.destroy();
    });
  });

  describe("the roots migration", () => {
    let database: DatabaseTestingModule;
    let migrations: DataSource;

    const query = async <Row extends object>(
      sql: string,
      parameters: unknown[] = [],
    ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

    /** Every row's identity, and every link. */
    const identities = async (): Promise<unknown> => ({
      attributes: await query(
        "SELECT id, slug FROM attributes WHERE slug = ANY($1) ORDER BY slug",
        [OLD_ROWS.map(([slug]) => slug)],
      ),
      links: await query(
        "SELECT meander_id, attribute_id FROM meander_attributes ORDER BY attribute_id",
      ),
    });

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [...DATABASE_ENTITIES],
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
        project: "meanderaw",
      });
      await pauseCronJob(database.container.admin, INGEST_JOB);
      migrations = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();
    });

    afterAll(async () => {
      await migrations.destroy();
      await database.close();
    });

    it("inserts no root into a database holding no attribute", async () => {
      expect.hasAssertions();

      await expect(query("SELECT slug FROM attributes")).resolves.toStrictEqual(
        [],
      );
    });

    it("moves old rows under their roots, keeping every id and link", async () => {
      expect.hasAssertions();

      await migrations.undoLastMigration();
      await migrations.undoLastMigration();
      await migrations.undoLastMigration();
      for (const [slug, rank, section, parent, value] of OLD_ROWS) {
        await query(
          `INSERT INTO attributes (slug, name, rank, section, "value", parent_id)
           VALUES ($1, $6, $2, $3, $4, (SELECT id FROM attributes WHERE slug = $5))`,
          [slug, rank, section, value, parent, slug],
        );
      }
      await database.module
        .get(DatabaseService)
        .save(meanderRecord({ code: "01x02y0" }));
      await query(
        `INSERT INTO meander_attributes (meander_id, attribute_id)
         SELECT meanders.id, attributes.id FROM meanders, attributes WHERE attributes.slug IN ('rows-3', 'arcade')`,
      );
      const before = await identities();

      await migrations.runMigrations();

      await expect(identities()).resolves.toStrictEqual(before);
      await expect(query(PLACES_QUERY)).resolves.toStrictEqual(
        [
          ["rows", "size", 1, null, "number", 4],
          ["columns", "size", 2, null, "number", null],
          ["unit-columns", "size", 3, null, "number", null],
          ["ink-point-count", "drawn-lines", 1, null, "number", null],
          ["dot-count", "drawn-lines", 2, null, "number", null],
          ["pattern", "patterns", 1, null, "category", null],
          ["comparison", "patterns", 2, null, "category", null],
          ["trait", "patterns", 3, null, "category", null],
          ["beta-count", "letters", 1, "Greek", "number", null],
          ["alef-count", "letters", 2, "Arabic", "number", null],
          ["arcade", "pattern", 0, null, null, null],
          ["rows-3", "rows", 0, null, null, null],
        ]
          .map(([slug, parent, rank, section, valueType, defaultValue]) => ({
            default_value: defaultValue,
            parent,
            rank,
            section,
            slug: String(slug),
            value_type: valueType,
          }))
          .toSorted((left, right) => left.slug.localeCompare(right.slug)),
      );
    });

    it("writes the roots with no flag set and no section, in order", async () => {
      expect.hasAssertions();

      const roots = await query<{ note: string; slug: string }>(
        `SELECT slug, name, rank::int AS rank, note FROM attributes
         WHERE parent_id IS NULL AND section IS NULL AND value_type IS NULL
           AND NOT (is_filterable OR is_filter_required OR is_groupable OR is_group_default
             OR is_selectable OR is_selected_default OR is_sortable OR is_sorted_default)
         ORDER BY rank`,
      );

      expect(roots.map(({ slug }) => slug)).toStrictEqual([
        "size",
        "drawn-lines",
        "corners-and-turns",
        "junctions-and-ends",
        "pieces",
        "repeating",
        "patterns",
        "letters",
      ]);
      expect(roots.map(({ note }) => note.endsWith("."))).not.toContain(false);
    });

    it.each([
      [
        "another kind",
        "UPDATE attributes SET value_type = 'text' WHERE slug = 'rows'",
      ],
      [
        "a root",
        "UPDATE attributes SET value_type = 'number' WHERE slug = 'size'",
      ],
    ])("refuses a value type of %s", async (_case, sql) => {
      expect.hasAssertions();

      await expect(query(sql)).rejects.toThrow(/attributes_value_type/u);
    });

    it("fills the copy's new columns at the next ingest", async () => {
      expect.hasAssertions();

      await query(
        `CALL meanderaw_analytical.ingest_analytical_data('meanderaw', ARRAY['attributes'])`,
      );
      const columns = "slug, value_type, default_value";

      await expect(
        query(
          `SELECT ${columns} FROM meanderaw_analytical.attributes ORDER BY slug`,
        ),
      ).resolves.toStrictEqual(
        await query(`SELECT ${columns} FROM attributes ORDER BY slug`),
      );
    });

    it("puts the rows back at the top as it reverts, losing none", async () => {
      expect.hasAssertions();

      const before = await identities();

      await migrations.undoLastMigration();
      await migrations.undoLastMigration();
      await migrations.undoLastMigration();

      await expect(identities()).resolves.toStrictEqual(before);
      await expect(
        query(
          `SELECT slug, rank::int AS rank, section FROM attributes WHERE parent_id IS NULL ORDER BY rank`,
        ),
      ).resolves.toStrictEqual(
        [
          ["rows", "Size"],
          ["columns", "Size"],
          ["unit-columns", "Size"],
          ["ink-point-count", "Measures"],
          ["dot-count", "Measures"],
          ["pattern", "Patterns"],
          ["comparison", "Comparisons"],
          ["trait", "Traits"],
          ["beta-count", "Greek"],
          ["alef-count", "Arabic"],
        ].map(([slug, section], index) => ({ rank: index + 1, section, slug })),
      );

      await migrations.runMigrations();
    });
  });

  describe("the letters migration", () => {
    let database: DatabaseTestingModule;
    let migrations: DataSource;

    const query = async <Row extends object>(
      sql: string,
      parameters: unknown[] = [],
    ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

    /** Each meander's links, a count read as its turning. */
    const held = async (): Promise<string[]> => {
      const rows = await query<{ held: string }>(
        `SELECT meander.code || ' ' || regexp_replace(attribute.slug, '-count(-[0-9]+)?$', '') AS held
         FROM meander_attributes AS link
         INNER JOIN meanders AS meander ON meander.id = link.meander_id
         INNER JOIN attributes AS attribute ON attribute.id = link.attribute_id
         ORDER BY 1`,
      );

      return rows.map((row) => row.held);
    };

    /** Each attribute under `letters`, with its parent. */
    const letters = async (): Promise<unknown[]> =>
      query(
        `SELECT attribute.slug, parent.slug AS parent, attribute.name, attribute.note,
           attribute.rank::int AS rank, attribute.section, attribute.value_type,
           attribute.is_filterable, attribute.is_groupable, attribute.is_selectable, attribute.is_sortable
         FROM attributes AS attribute INNER JOIN attributes AS parent ON parent.id = attribute.parent_id
         WHERE attribute.section IS NOT NULL OR parent.section IS NOT NULL
         ORDER BY attribute.slug`,
      );

    /** The ids of the named attributes, in the names' order. */
    const idsOf = async (slugs: readonly string[]): Promise<string[]> => {
      const rows = await query<{ id: string; slug: string }>(
        "SELECT id, slug FROM attributes WHERE slug = ANY($1)",
        [slugs],
      );

      return slugs.map(
        (slug) => rows.find((row) => row.slug === slug)?.id ?? "",
      );
    };

    /** Links to these attributes, with each row's version. */
    const versions = async (ids: readonly string[]): Promise<unknown[]> =>
      query(
        `SELECT meander_id, attribute_id, xmin::text AS version FROM meander_attributes
         WHERE attribute_id = ANY($1) ORDER BY meander_id, attribute_id`,
        [ids],
      );

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [...DATABASE_ENTITIES],
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
        project: "meanderaw",
      });
      await pauseCronJob(database.container.admin, INGEST_JOB);
      migrations = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();
      // The previous shape: a number for each turning, and a value for each count.
      await migrations.undoLastMigration();
      await migrations.undoLastMigration();
      await query(
        "INSERT INTO attributes (slug, name, note, rank) VALUES ('letters', 'Letters', 'How many.', 8)",
      );
      for (const [slug, section, counts] of OLD_TURNINGS) {
        await query(
          `INSERT INTO attributes (slug, name, rank, section, value_type, is_groupable, is_sortable, parent_id)
           VALUES ($1, $3, 9, $2, 'number', true, true, (SELECT id FROM attributes WHERE slug = 'letters'))`,
          [slug, section, slug],
        );
        for (const count of counts) {
          await query(
            `INSERT INTO attributes (slug, name, rank, "value", parent_id)
             VALUES ($1, $2, 0, $3, (SELECT id FROM attributes WHERE slug = $4))`,
            [`${slug}-${String(count)}`, String(count), count, slug],
          );
        }
      }
      const links: Record<string, readonly string[]> = {
        // One letter turned one way twice, and another once.
        "01x02y0": [
          "a-southeast-latin-count-2",
          "tu-soil-northwest-half-hanzi-count-1",
        ],
        "01x02y1": [
          "a-southeast-latin-count-1",
          "ain-final-southwest-arabic-count-3",
        ],
        "01x02y2": ["a-southwest-latin-count-1"],
        "01x02y3": [],
      };
      for (const [code, slugs] of Object.entries(links)) {
        await database.module
          .get(DatabaseService)
          .save(meanderRecord({ code }));
        await query(
          `INSERT INTO meander_attributes (meander_id, attribute_id)
           SELECT meanders.id, attributes.id FROM meanders, attributes
           WHERE meanders.code = $1 AND attributes.slug = ANY($2)`,
          [code, slugs],
        );
      }
    });

    afterAll(async () => {
      await migrations.destroy();
      await database.close();
    });

    it("keeps every turning a meander holds, linked once, as its lowest count's row", async () => {
      expect.hasAssertions();

      const before = await held();
      // Each turning's lowest count, or its number where nothing counts it.
      const lowest = await idsOf([
        "a-southeast-latin-count-1",
        "a-southwest-latin-count-1",
        "tu-soil-northwest-half-hanzi-count-1",
        "ain-final-southwest-arabic-count-2",
        "a-northeast-latin-count",
      ]);
      const untouched = await versions(lowest);

      await migrations.runMigrations();

      await expect(held()).resolves.toStrictEqual(before);
      await expect(
        idsOf([
          "a-southeast-latin",
          "a-southwest-latin",
          "tu-soil-northwest-half-hanzi",
          "ain-final-southwest-arabic",
          "a-northeast-latin",
        ]),
      ).resolves.toStrictEqual(lowest);
      // The links to a kept row are never written.
      expect(untouched).toHaveLength(3);
      const after = await versions(lowest);
      for (const link of untouched) expect(after).toContainEqual(link);
      await expect(
        query("SELECT slug FROM attributes WHERE slug LIKE '%-count%'"),
      ).resolves.toStrictEqual([]);
    });

    it("files each turning under its letter form, a category", async () => {
      expect.hasAssertions();

      const rows = await letters();
      const form = {
        is_filterable: true,
        is_groupable: true,
        is_selectable: true,
        is_sortable: false,
        parent: "letters",
        value_type: "category",
      };
      const turning = {
        is_filterable: true,
        is_groupable: false,
        is_selectable: true,
        is_sortable: false,
        section: null,
        value_type: null,
      };

      expect(rows).toHaveLength(8);
      for (const expected of [
        {
          ...form,
          name: "Tu Soil Hanzi",
          note: "土 (hanzi tu, soil or earth): two two-unit bars threaded on a vertical stroke that runs a unit above the upper bar and stops at the lower.",
          rank: 87,
          section: "Hanzi",
          slug: "tu-soil-hanzi",
        },
        {
          ...turning,
          name: "Southwest",
          note: "Drawn upright. Also reads as the final Arabic غ (ghain).",
          parent: "ain-final-arabic",
          rank: 5,
          slug: "ain-final-southwest-arabic",
        },
        {
          ...turning,
          name: "Northwest Half",
          note: "Mirrored east to west and north to south, then turned a half turn. Also reads as the hanzi 士 (shi).",
          parent: "tu-soil-hanzi",
          rank: 15,
          slug: "tu-soil-northwest-half-hanzi",
        },
      ]) {
        expect(rows).toContainEqual(expected);
      }
      await expect(
        query("SELECT note FROM attributes WHERE slug = 'letters'"),
      ).resolves.toStrictEqual([
        {
          note: "The letters of several scripts drawn in a meander, and which way each is turned.",
        },
      ]);
    });

    it("returns each turning as a number, each link a count of 1, as it reverts", async () => {
      expect.hasAssertions();

      const before = await held();
      const turnings = [
        "a-southeast-latin",
        "a-southwest-latin",
        "a-northeast-latin",
      ];
      const ids = await idsOf(turnings);
      const untouched = await versions(ids);

      await migrations.undoLastMigration();
      await migrations.undoLastMigration();

      // A held turning is its count of 1 again; one nothing holds, its field.
      await expect(
        idsOf([
          "a-southeast-latin-count-1",
          "a-southwest-latin-count-1",
          "a-northeast-latin-count",
        ]),
      ).resolves.toStrictEqual(ids);
      await expect(versions(ids)).resolves.toStrictEqual(untouched);
      await expect(idsOf(["a-northeast-latin-count-1"])).resolves.toStrictEqual(
        [""],
      );

      await expect(held()).resolves.toStrictEqual(before);
      await expect(
        query(
          "SELECT slug, name, section, value_type FROM attributes WHERE slug IN ('a-latin', 'a-southeast-latin-count', 'a-southeast-latin-count-1') ORDER BY slug",
        ),
      ).resolves.toStrictEqual([
        {
          name: "A Southeast Latin Count",
          section: "Latin",
          slug: "a-southeast-latin-count",
          value_type: "number",
        },
        {
          name: "1",
          section: null,
          slug: "a-southeast-latin-count-1",
          value_type: null,
        },
      ]);

      await migrations.runMigrations();

      await expect(held()).resolves.toStrictEqual(before);
    });
  });

  describe("over an empty database", () => {
    let database: DatabaseTestingModule;

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [Meander],
        migrations: [],
        project: "meanderaw",
      });
    });

    afterAll(async () => {
      await database.close();
    });

    it("applies every migration as the application starts", async () => {
      expect.hasAssertions();

      await expect(
        database.dataSource.query<{ count: number }[]>(
          "select count(*)::int as count from migrations",
        ),
      ).resolves.toStrictEqual([
        { count: MEANDERAW_DATABASE_MIGRATIONS.length },
      ]);
    });
  });
});
