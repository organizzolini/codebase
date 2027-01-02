import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  expectNaturalKeys,
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { meanderRecord } from "../../../../../testing/meanders";
import {
  DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { DatabaseService } from "../../database.service";
import { Meander } from "../meander/meander.entities";

import { AttributeExpression } from "./attribute-expression.entities";
import { Attribute } from "./attribute.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The analytical ingest's job: its database, then its schema. */
const INGEST_JOB = "ingest_analytical_data/meanderaw_testing/meanderaw";

/** The migration that adds the attributes. */
const ATTRIBUTES_MIGRATION = "Migration1798093295626";

/** Every table with a copy. */
const COPIES = [
  "meanders",
  "meander_attributes",
  "attributes",
  "attribute_expressions",
];

/**
 * Migrates a throwaway Postgres and asserts the attributes, their expression trees, the links and the DuckLake copies of them and the meanders.
 */
describe(Attribute, () => {
  let admin: DataSource;
  let database: DatabaseTestingModule;

  const query = async <Row extends object>(
    sql: string,
    parameters: unknown[] = [],
  ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

  /** Each row of `source` as JSON with sorted keys, themselves sorted. */
  const jsonRows = async (source: string): Promise<string[]> => {
    const rows = await query(source);
    return rows
      .map((row) => JSON.stringify(row, Object.keys(row).toSorted()))
      .toSorted((left, right) => left.localeCompare(right));
  };

  /** Runs the job's command once, while its schedule is paused. */
  const ingest = async (): Promise<void> => {
    const [job] = await admin.query<{ command: string }[]>(
      "select command from cron.job where jobname = $1",
      [INGEST_JOB],
    );
    await query(job?.command ?? "missing job");
  };

  /** Every table's rows in `schema`, over the columns its copy holds. */
  const rowsIn = async (schema: string): Promise<Record<string, string[]>> => {
    const tables: Record<string, string[]> = {};
    for (const table of COPIES) {
      const columns = await query<{ name: string }>(
        `select '"' || attname || '"' as name from pg_attribute
          where attrelid = $1::regclass and attnum > 0 and not attisdropped
          order by attnum`,
        [`meanderaw_analytical.${table}`],
      );
      const names = columns.map(({ name }) => name).join(", ");
      tables[table] = await jsonRows(`select ${names} from ${schema}.${table}`);
    }
    return tables;
  };

  /** Runs the ingest, then compares each copy with its source. */
  const expectCopiesToEqualSources = async (): Promise<void> => {
    await ingest();

    const sources = await rowsIn("meanderaw");

    expect(Object.values(sources)).not.toContainEqual([]);
    await expect(rowsIn("meanderaw_analytical")).resolves.toStrictEqual(
      sources,
    );
  };

  /** Each meander's linked slugs, by Code. */
  const links = async (): Promise<Record<string, string[]>> => {
    const meanders = await database.repository(Meander).find({
      order: { attributes: { slug: "ASC" }, code: "ASC" },
      relations: { attributes: true },
    });

    return Object.fromEntries(
      meanders.map(({ attributes = [], code }) => [
        code,
        attributes.map(({ slug }) => slug),
      ]),
    );
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: "meanderaw",
    });
    admin = new DataSource({ type: "postgres", ...database.container.admin });
    await admin.initialize();
    // The tests run the job's command themselves, so the schedule must not.
    await pauseCronJob(database.container.admin, INGEST_JOB);

    const service = database.module.get(DatabaseService);
    await service.save(
      meanderRecord({ code: "01x02y0", symmetricalCodes: ["a", "b"] }),
    );
    await service.save(meanderRecord({ code: "01x02y1", isHardcoded: false }));
    const attributes = database.repository(Attribute);
    const field = await attributes.save({
      isFilterRequired: true,
      isSortedDefault: true,
      name: "Rows",
      rank: 0,
      section: "Size",
      slug: "rows",
    });
    const value = await attributes.save({
      name: "3",
      parent: field,
      rank: 0,
      slug: "rows-3",
      value: 3,
    });
    const density = await attributes.save({
      link: "https://example.com/density",
      name: "Density",
      note: "How much is inked.",
      rank: 1,
      slug: "density",
    });
    const trees = database.dataSource.getTreeRepository(AttributeExpression);
    const root = await trees.save({
      kind: "operator",
      operator: "divide",
      position: 0,
    });
    await trees.save({
      attribute: field,
      kind: "attribute",
      parent: root,
      position: 0,
    });
    await trees.save({ kind: "number", parent: root, position: 1, value: 2 });
    await attributes.update(density.id, { expression: root });
    const meanders = await database.repository(Meander).find({
      order: { code: "ASC" },
    });

    for (const meander of meanders) {
      await database
        .repository(Meander)
        .createQueryBuilder()
        .relation("attributes")
        .of(meander)
        .add([value, density]);
    }
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await admin.destroy();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("names a natural key for every table a sync merges", () => {
    expect.hasAssertions();

    expect(() => {
      expectNaturalKeys([...DATABASE_ENTITIES]);
    }).not.toThrow();
  });

  it("holds a value beneath its field, identified by a uuid", async () => {
    expect.hasAssertions();

    const [field] = await database.repository(Attribute).find({
      order: { children: { slug: "ASC" } },
      relations: { children: true },
      where: { slug: "rows" },
    });

    expect(field?.id).toMatch(/^[\da-f-]{36}$/u);
    expect(
      field?.children?.map(({ slug, value }) => [slug, value]),
    ).toStrictEqual([["rows-3", 3]]);
  });

  it("links a meander to its attributes through the relation", async () => {
    expect.hasAssertions();

    await expect(links()).resolves.toStrictEqual({
      "01x02y0": ["density", "rows-3"],
      "01x02y1": ["density", "rows-3"],
    });
  });

  it("refuses a second attribute with one slug", async () => {
    expect.hasAssertions();

    await expect(
      database
        .repository(Attribute)
        .insert({ name: "x", rank: 0, slug: "rows" }),
    ).rejects.toThrow(/attributes_natural_key/u);
  });

  it("reads an expression tree, its operands in order", async () => {
    expect.hasAssertions();

    const { expression } = await database.repository(Attribute).findOneOrFail({
      relations: { expression: true },
      where: { slug: "density" },
    });
    const nodes = await database.repository(AttributeExpression).find({
      order: { position: "ASC" },
      relations: { attribute: true },
      where: { parentId: expression?.id ?? "" },
    });

    expect(expression?.operator).toBe("divide");
    expect(
      nodes.map(({ attribute, kind, value }) => [
        kind,
        attribute?.slug ?? value,
      ]),
    ).toStrictEqual([
      ["attribute", "rows"],
      ["number", 2],
    ]);
  });

  it.each([
    { kind: "attribute", missing: "no attribute" },
    { kind: "number", missing: "no number" },
    { kind: "operator", missing: "no operator" },
  ])("refuses a $kind node with $missing", async ({ kind }) => {
    expect.hasAssertions();

    await expect(
      database.repository(AttributeExpression).insert({ kind, position: 0 }),
    ).rejects.toThrow(/attribute_expressions_kind/u);
  });

  it("refuses an attribute node naming no row of the attributes", async () => {
    expect.hasAssertions();

    await expect(
      database.repository(AttributeExpression).insert({
        attribute: { id: "00000000-0000-0000-0000-000000000000" },
        kind: "attribute",
        position: 0,
      }),
    ).rejects.toThrow(/foreign key/u);
  });

  it("copies every table after an ingest, and again after a change", async () => {
    expect.hasAssertions();

    await expectCopiesToEqualSources();

    await query("update attributes set rank = 2 where slug = 'density'");
    await query(
      `delete from meander_attributes where attribute_id =
         (select id from attributes where slug = 'density')`,
    );

    await expectCopiesToEqualSources();
  });

  it("sorts the copied links by attribute then meander, and the meanders by size and Code", async () => {
    expect.hasAssertions();

    const sorted = await query<{ expressions: string; table: string }>(
      `select lake.table_name as table, string_agg(sorted.expression, ',' order by sorted.sort_key_index) as expressions
         from ducklake.ducklake_sort_expression as sorted
         join ducklake.ducklake_sort_info as info using (sort_id, table_id)
         join ducklake.ducklake_table as lake using (table_id)
         join ducklake.ducklake_schema as namespace using (schema_id)
        where namespace.schema_name = 'meanderaw_analytical'
          and namespace.end_snapshot is null and lake.end_snapshot is null and info.end_snapshot is null
        group by lake.table_name order by lake.table_name`,
    );

    expect(
      sorted.map((row) => [row.table, row.expressions.replaceAll('"', "")]),
    ).toStrictEqual([
      ["meander_attributes", "attribute_id,meander_id"],
      ["meanders", "rows,columns,code"],
    ]);
  });

  it("still clears and writes meanders, as a draw does, with links stored", async () => {
    expect.hasAssertions();

    const service = database.module.get(DatabaseService);

    await service.clear();
    await service.save(meanderRecord({ code: "01x02y0" }));

    await expect(links()).resolves.toStrictEqual({ "01x02y0": [] });
  });

  it("migrates down and up over a filled database, keeping its meanders", async () => {
    expect.hasAssertions();

    const dataSource = await new DataSource({
      ...database.dataSource.options,
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
    }).initialize();
    try {
      await pauseCronJob(database.container.admin, INGEST_JOB);
      // Constraints, letters, roots, the later table drop, then attributes.
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();

      await expect(
        query("select to_regclass('meanderaw.attributes') as attributes"),
      ).resolves.toStrictEqual([{ attributes: null }]);
      await expect(query("select code from meanders")).resolves.toStrictEqual([
        { code: "01x02y0" },
      ]);

      await expect(dataSource.runMigrations()).resolves.toMatchObject([
        { name: ATTRIBUTES_MIGRATION },
        { name: "Migration1798163924360" },
        { name: "Migration1798219404736" },
        { name: "Migration1798222631561" },
        { name: "Migration1798857356684" },
      ]);
    } finally {
      await dataSource.destroy();
    }
  });
});
