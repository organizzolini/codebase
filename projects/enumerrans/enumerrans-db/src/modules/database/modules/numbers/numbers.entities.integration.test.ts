import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createDataSource } from "@codebase/persistence";
import {
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { ANALYTICAL_INGEST_JOB } from "../../../../../testing/analytical-ingest.constants";
import {
  DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import { NumberTag } from "./numbers.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The migration that makes the copies. */
const COPIES_MIGRATION = "Migration1798004906293";

/** A diamond of tags, top to bottom, then an unrelated one. */
const SLUGS = [
  "perfection",
  "exact-ratio",
  "near-misses",
  "perfect",
  "primality",
];

/**
 * Migrates a throwaway Postgres and asserts the number tags, the tag trees and
 * the DuckLake copy of the numbers, each with a column per tag it is under.
 */
describe(NumberTag, () => {
  let admin: DataSource;
  let database: DatabaseTestingModule;
  /** Ids of the tags in `SLUGS`. */
  let ids: string[];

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

  /** Each column of `table` as its name and type, in name order. */
  const columns = async (table: string): Promise<string[]> => {
    const rows = await query<{ definition: string }>(
      `select attname || ' ' || format_type(atttypid, atttypmod) as definition
         from pg_attribute
        where attrelid = $1::regclass and attnum > 0 and not attisdropped
        order by attname`,
      [table],
    );
    return rows.map(({ definition }) => definition);
  };

  /** Runs the job's command once, while its schedule is paused. */
  const ingest = async (): Promise<void> => {
    const [job] = await admin.query<{ command: string }[]>(
      "select command from cron.job where jobname = $1",
      [ANALYTICAL_INGEST_JOB],
    );
    await query(job?.command ?? "missing job");
  };

  /** Each copied number with its true tag columns, in name order. */
  const taggedNumbers = async (): Promise<Record<string, string[]>> => {
    const rows = await query<Record<string, unknown>>(
      "select * from enumerrans_analytical.numbers",
    );
    return Object.fromEntries(
      rows.map((row) => [
        String(row["value"]),
        Object.keys(row)
          .filter((column) => row[column] === true)
          .toSorted(),
      ]),
    );
  };

  /** Runs the ingest, then compares the copy with `numbers`. */
  const ingestAndCompare = async (): Promise<void> => {
    await ingest();

    const sourceColumns = await columns("enumerrans.numbers");
    const names = sourceColumns.map((column) => `"${column.split(" ")[0]}"`);
    const copied = await jsonRows(
      `select ${names.join(", ")} from enumerrans_analytical.numbers`,
    );
    const copiedColumns = await columns("enumerrans_analytical.numbers");

    expect(copied).toHaveLength(3);
    expect(copied).toStrictEqual(
      await jsonRows("select * from enumerrans.numbers"),
    );
    expect(
      copiedColumns.filter((column) => !column.endsWith(" boolean")),
    ).toStrictEqual(sourceColumns);
    // Every tag column of every number holds true or false, never null.
    const rows = await query<Record<string, unknown>>(
      "select * from enumerrans_analytical.numbers",
    );
    const flags = rows
      .flatMap((row) => Object.values(row))
      .filter((value) => typeof value === "boolean");

    expect(flags).toHaveLength(
      rows.length * (copiedColumns.length - sourceColumns.length),
    );
  };

  /** How many jobs, analytical tables and views are installed. */
  const installed = async (): Promise<number[]> => {
    const jobs = await admin.query<unknown[]>(
      "select 1 from cron.job where jobname = $1",
      [ANALYTICAL_INGEST_JOB],
    );
    const tables = await query(
      "select 1 from pg_class where relnamespace = to_regnamespace('enumerrans_analytical') and relkind = 'r'",
    );
    const views = await query(
      "select 1 from pg_class where relnamespace = to_regnamespace('enumerrans_analytical') and relkind = 'v'",
    );
    return [jobs.length, tables.length, views.length];
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      analytical: true,
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
    });
    admin = new DataSource({ type: "postgres", ...database.container.admin });
    await admin.initialize();
    // The tests run the job's command themselves, so the schedule must not.
    await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);

    await query(
      `insert into numbers (value, abundancy, abundancy_denominator, abundancy_numerator, aliquot_length, aliquot_sum,
         bi_unitary_divisor_sum, divisor_count, divisor_sum, infinitary_divisor_sum, quasi_aliquot_length,
         quasi_aliquot_sum, unitary_aliquot_sum, unitary_divisor_count, unitary_divisor_sum)
       values (1, 1, 1, 1, 1, 0, 1, 1, 1, 1, null, -1, 0, 1, 1),
              (2, 1.5, 2, 3, 2, 1, 3, 2, 3, 3, 1, 0, 1, 2, 3),
              (6, 2, 1, 2, null, 6, 12, 4, 12, 12, 1, 5, 6, 4, 12)`,
    );
    const tags = await query<{ id: string }>(
      `insert into tags (name, note, slug)
       select slug, '', slug from unnest($1::text[]) as slug
       returning id`,
      [SLUGS],
    );
    ids = tags.map(({ id }) => id);
    await query(
      `insert into tag_edges (source_node, target_node) values ($1, $2), ($1, $3), ($2, $4), ($3, $4)`,
      ids.slice(0, 4),
    );
    // 7 has no `numbers` row: the links carry no foreign key to it.
    await query(
      `insert into number_tags (value, tag_id) values (1, $1), (6, $2), (7, $2)`,
      [ids[0], ids[3]],
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await admin.destroy();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("keys a link on its number and tag, and requires only the tag to exist", async () => {
    expect.hasAssertions();

    const links = database.repository(NumberTag);

    await expect(
      links.insert({ tagId: ids[3] ?? "", value: "6" }),
    ).rejects.toThrow(/duplicate key/u);
    await expect(
      links.insert({
        tagId: "00000000-0000-7000-8000-000000000000",
        value: "6",
      }),
    ).rejects.toThrow(/foreign key/u);
  });

  it("lists each tag under itself and under each ancestor once, whatever the paths", async () => {
    expect.hasAssertions();

    const [top, left, right, bottom, unrelated] = ids;
    const pairs = [
      [top, top],
      [top, left],
      [top, right],
      [top, bottom],
      [left, left],
      [left, bottom],
      [right, right],
      [right, bottom],
      [bottom, bottom],
      [unrelated, unrelated],
    ];

    await expect(
      jsonRows("select ancestor_id, descendant_id from tag_trees"),
    ).resolves.toStrictEqual(
      pairs
        .map(([ancestor, descendant]) =>
          JSON.stringify({
            ancestor_id: ancestor,
            descendant_id: descendant,
          }),
        )
        .toSorted((first, second) => first.localeCompare(second)),
    );
  });

  it("enables a new tag", async () => {
    expect.hasAssertions();

    await expect(
      query("select distinct is_disabled from tags"),
    ).resolves.toStrictEqual([{ is_disabled: false }]);
  });

  it("copies every number and field in one ingest, sorted, with no partitions", async () => {
    expect.hasAssertions();

    await ingestAndCompare();

    await expect(
      query(
        `select lake.table_name, trim(both '"' from sorted.expression) as expression
           from ducklake.ducklake_sort_expression as sorted
           join ducklake.ducklake_sort_info as info using (sort_id, table_id)
           join ducklake.ducklake_table as lake using (table_id)
          where lake.end_snapshot is null and info.end_snapshot is null
          order by lake.table_name collate "C", sorted.sort_key_index`,
      ),
    ).resolves.toStrictEqual([{ expression: "value", table_name: "numbers" }]);
    await expect(
      query(
        "select 1 from ducklake.ducklake_partition_info where end_snapshot is null",
      ),
    ).resolves.toStrictEqual([]);
  });

  // Delta encoding and no compression halve what reading a whole column costs.
  it("writes the copy delta-encoded and uncompressed, whichever table a rebuild leaves", async () => {
    expect.hasAssertions();

    await expect(
      query(
        `select option_name, value, scope, scope_entry from ducklake.options()
          where option_name like 'parquet%' order by option_name collate "C"`,
      ),
    ).resolves.toStrictEqual(
      [
        ["parquet_compression", "uncompressed"],
        ["parquet_version", "V2"],
      ].map(([name, value]) => ({
        option_name: name,
        scope: "SCHEMA",
        scope_entry: "enumerrans_analytical",
        value,
      })),
    );
  });

  it("marks each tag a number is under true on its row, and every other false", async () => {
    expect.hasAssertions();

    await ingest();

    await expect(taggedNumbers()).resolves.toStrictEqual({
      "1": ["perfection"],
      "2": [],
      "6": ["exact_ratio", "near_misses", "perfect", "perfection"],
    });
  });

  it("copies again after a write to only the links or only the edges", async () => {
    expect.hasAssertions();

    const unrelated = ids[4];
    await ingest();

    // Cleaned up even on a failure, so the revert test starts from the seed.
    try {
      await query("insert into number_tags (value, tag_id) values (2, $1)", [
        ids[3],
      ]);
      await ingest();

      await expect(taggedNumbers()).resolves.toHaveProperty("2", [
        "exact_ratio",
        "near_misses",
        "perfect",
        "perfection",
      ]);

      await query(
        "insert into tag_edges (source_node, target_node) values ($1, $2)",
        [unrelated, ids[0]],
      );
      await ingest();

      await expect(taggedNumbers()).resolves.toHaveProperty("1", [
        "perfection",
        "primality",
      ]);
    } finally {
      await query("delete from tag_edges where source_node = $1", [unrelated]);
      await query("delete from number_tags where value = 2");
    }
  });

  it("removes the job and the copies on revert, and copies the kept rows again after", async () => {
    expect.hasAssertions();

    const migrator = createDataSource(
      {
        entities: [...DATABASE_ENTITIES],
        migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
        project: "enumerrans",
      },
      database.container.environment,
    );
    await migrator.initialize();
    try {
      const position = migrator.migrations.findIndex(
        ({ constructor }) => constructor.name === COPIES_MIGRATION,
      );
      expect(position).not.toBe(-1);
      for (const _ of migrator.migrations.slice(position)) {
        await migrator.undoLastMigration();
      }

      await expect(installed()).resolves.toStrictEqual([0, 0, 0]);

      await migrator.runMigrations();
      // Migrating again schedules the job afresh.
      await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);
    } finally {
      await migrator.destroy();
    }
    // The revert dropped the links, so write one again.
    await query("insert into number_tags (value, tag_id) values (6, $1)", [
      ids[0],
    ]);

    // The copy and the change marks, then the source view.
    await expect(installed()).resolves.toStrictEqual([1, 2, 1]);
    await ingestAndCompare();
  });
});
