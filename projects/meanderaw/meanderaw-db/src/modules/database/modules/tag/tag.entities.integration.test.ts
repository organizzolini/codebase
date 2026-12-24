import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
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

import { MeanderTag, Tag, TagTree } from "./tag.entities";
import { refreshTagTrees } from "./tag.utilities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The analytical ingest's job: its database, then its schema. */
const INGEST_JOB = "ingest_analytical_data/meanderaw_testing/meanderaw";

/** The migration that adds the tags. */
const TAGS_MIGRATION = "Migration1798093295626";

/** A diamond of tags, top to bottom, then an unrelated one. */
const SLUGS = ["letters", "arabic", "greek", "ain", "dot-count"];

/** Every table with a copy, and each column of its copy. */
const COPIES = [
  "meanders",
  "meander_tags",
  "tags",
  "tag_edges",
  "tag_trees",
  "views",
];

/**
 * Migrates a throwaway Postgres and asserts the tag tables, the saved views and
 * the DuckLake copies of them and the meanders.
 */
describe(Tag, () => {
  let admin: DataSource;
  let database: DatabaseTestingModule;
  /** Ids of the tags in `SLUGS`. */
  let ids: number[];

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

  /** The ancestor and descendant slugs of `tag_trees`, sorted. */
  const trees = async (): Promise<string[]> =>
    jsonRows(
      `select ancestor.slug as ancestor, descendant.slug as descendant
         from tag_trees as tree
         inner join tags as ancestor on ancestor.id = tree.ancestor_id
         inner join tags as descendant on descendant.id = tree.descendant_id`,
    );

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      analytical: true,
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
    await service.saveAll([
      meanderRecord({ code: "01x02y0", symmetricalCodes: ["a", "b"] }),
      meanderRecord({ code: "01x02y1", isHardcoded: false }),
    ]);
    const tags = await database.repository(Tag).save(
      SLUGS.map((slug, rank) => ({
        key: slug,
        name: slug,
        rank,
        slug,
        ...(slug === "dot-count" ? { isRequired: true, value: 4.5 } : {}),
      })),
    );
    ids = tags.map(({ id }) => id);
    await query(
      `insert into tag_edges (source_node, target_node) values ($1, $2), ($1, $3), ($2, $4), ($3, $4)`,
      ids.slice(0, 4),
    );
    await refreshTagTrees(database.dataSource.manager);
    await query(
      `insert into meander_tags (meander_number, tag_id)
       select number, tag_id from meanders, unnest($1::bigint[]) as tag_id`,
      [[ids[3], ids[4]]],
    );
    await query(
      `insert into views (slug, name, note, rank, query)
       values ('fork', 'Fork', 'Two forks or more', 1, $1)`,
      [JSON.stringify({ rules: [{ negated: true, tag: "comb" }] })],
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await admin.destroy();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("numbers each meander with a different whole number, read as one", async () => {
    expect.hasAssertions();

    const meanders = await database.repository(Meander).find();
    const numbers = meanders.map(({ number }) => number);

    expect(new Set(numbers).size).toBe(2);
    expect(numbers.every((number) => Number.isInteger(number))).toBe(true);
  });

  it("reads every bigint id back as a number", async () => {
    expect.hasAssertions();

    const [link] = await database.repository(MeanderTag).find({ take: 1 });
    const tag = await database.repository(Tag).findOneByOrFail({ slug: "ain" });
    const [tree] = await database.repository(TagTree).find({ take: 1 });
    const [edge] = await database.repository(Tag).find({
      relations: { childEdges: true },
      where: { slug: "arabic" },
    });

    expect([
      ...ids,
      tag.id,
      link?.meanderNumber,
      link?.tagId,
      tree?.ancestorId,
      tree?.descendantId,
      ...Object.values(edge?.childEdges?.[0] ?? {}),
    ]).toStrictEqual(Array.from({ length: 12 }, () => expect.any(Number)));
  });

  it("refuses a second tag with one slug, and a second link", async () => {
    expect.hasAssertions();

    await expect(
      database.repository(Tag).insert({ key: "x", name: "x", slug: "ain" }),
    ).rejects.toThrow(/tags_natural_key/u);

    const [link] = await database.repository(MeanderTag).find({ take: 1 });

    await expect(
      database.repository(MeanderTag).insert({
        meanderNumber: link?.meanderNumber ?? 0,
        tagId: link?.tagId ?? 0,
      }),
    ).rejects.toThrow(/duplicate key/u);
  });

  it("lists every ancestor pair once, each tag under itself", async () => {
    expect.hasAssertions();

    const expected = [
      ...SLUGS.map((slug) => [slug, slug]),
      ["letters", "arabic"],
      ["letters", "greek"],
      ["letters", "ain"],
      ["arabic", "ain"],
      ["greek", "ain"],
    ];

    await expect(trees()).resolves.toStrictEqual(
      expected
        .map(([ancestor, descendant]) =>
          JSON.stringify({ ancestor, descendant }),
        )
        .toSorted((left, right) => left.localeCompare(right)),
    );
  });

  it("shows another connection the old links and trees until a rewrite commits", async () => {
    expect.hasAssertions();

    const before = await database.repository(TagTree).count();
    const runner = database.dataSource.createQueryRunner();
    await runner.startTransaction();
    try {
      await runner.query("delete from tag_edges");
      await refreshTagTrees(runner.manager);

      await expect(runner.manager.count(TagTree)).resolves.toBe(SLUGS.length);
      await expect(database.repository(TagTree).count()).resolves.toBe(before);
    } finally {
      await runner.rollbackTransaction();
      await runner.release();
    }
  });

  it("copies every table after an ingest, and again after a change", async () => {
    expect.hasAssertions();

    await expectCopiesToEqualSources();

    await query("delete from meander_tags where tag_id = $1", [ids[4]]);
    await query("update views set rank = 2");

    await expectCopiesToEqualSources();
  });

  it("sorts the copied links by tag then number, and the meanders by number", async () => {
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

    expect(sorted).toStrictEqual([
      { expressions: "tag_id,meander_number", table: "meander_tags" },
      { expressions: "number", table: "meanders" },
    ]);
  });

  it("still clears and writes meanders, as a draw does, with links stored", async () => {
    expect.hasAssertions();

    const service = database.module.get(DatabaseService);

    await service.clear();
    await service.saveAll([meanderRecord({ code: "01x02y0" })]);

    await expect(
      database.repository(Meander).findOneByOrFail({ code: "01x02y0" }),
    ).resolves.toMatchObject({ code: "01x02y0" });
  });

  it("migrates down and up over a filled database, numbering its meanders", async () => {
    expect.hasAssertions();

    const dataSource = await new DataSource({
      ...database.dataSource.options,
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
    }).initialize();
    try {
      await pauseCronJob(database.container.admin, INGEST_JOB);
      await dataSource.undoLastMigration();

      await expect(
        query("select to_regclass('meanderaw.tags') as tags"),
      ).resolves.toStrictEqual([{ tags: null }]);
      await expect(query("select code from meanders")).resolves.toStrictEqual([
        { code: "01x02y0" },
      ]);

      await expect(dataSource.runMigrations()).resolves.toMatchObject([
        { name: TAGS_MIGRATION },
      ]);
      await expect(
        query("select code, number from meanders"),
      ).resolves.toStrictEqual([{ code: "01x02y0", number: "1" }]);
    } finally {
      await dataSource.destroy();
    }
  });
});
