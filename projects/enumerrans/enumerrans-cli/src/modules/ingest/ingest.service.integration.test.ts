import { DataSource } from "typeorm";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  ClassifyService,
  DivisorsService,
  FriendlinessService,
  SequencesService,
  SievesService,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  ENUMERRANS_DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
  EnumerransDatabaseModule,
} from "@codebase/enumerrans-db";
import { ANALYTICAL_INGEST_JOB } from "@codebase/enumerrans-db/testing";
import { LoggerModule } from "@codebase/observability";
import {
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestService } from "./ingest.service";
import { CatalogIngestService } from "./modules/catalog-ingest/catalog-ingest.service";
import { NumbersIngestService } from "./modules/numbers-ingest/numbers-ingest.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Every catalog row's id, to prove a rerun keeps it. */
const CATALOG_QUERY = `
  select 'tags' as "table", slug, id::text as id from tags
  union all select 'measures', slug, id::text from measures
  union all select 'metrics', slug, id::text from metrics
  union all select 'metric_expressions', path, id::text from metric_expressions
  union all select 'oeis', id, id from oeis_sequences
  order by 1, 2`;

/** Row counts of the number tables. */
const NUMBERS_QUERY = `
  select
    (select count(*) from numbers)::text as numbers,
    (select count(*) from divisor_edges)::text as "divisorEdges",
    (select count(*) from aliquot_edges)::text as "aliquotEdges",
    (select count(*) from number_tags)::text as "numberTags"`;

/** Numbers up to 100 under each tag. */
const TAG_COUNTS_AT_100 =
  "abundant:22 almost-perfect:7 amicable:0 aspiring:2 betrothed:2 bi-unitary-perfect:3 colossally-abundant:4 composite:74 deficient:76 friendliness-unknown:41 friendly:4 harmonic:3 hemi-perfect:2 highly-composite:9 infinitary-perfect:3 mersenne-prime:3 multi-perfect:2 near-perfect:7 perfect:2 prime:25 primitive-abundant:3 quad-perfect:0 quasi-abundant:22 quasi-aspiring:0 quasi-deficient:78 quasi-perfect:0 quasi-sociable:0 quasi-socially-aspiring:1 quasi-terminates:97 quasi-unresolved:0 quasi-untouchable:5 robin-violator:18 semi-perfect:23 sociable:0 socially-aspiring:0 solitary:55 sublime:1 superabundant:9 terminates:96 tri-perfect:0 unit:1 unitary-perfect:3 unresolved:0 untouchable:5";

/** Columns no tag names now, kept for the pods of the last release. */
const RETIRED_COLUMNS = [
  "magnitude_1_10",
  "magnitude_11_100",
  "magnitude_101_1000",
  "magnitude_1001_10000",
  "magnitude_10001_100000",
  "magnitude_100001_1000000",
];

/** Each number's tags, by slug, for the given numbers. */
const NUMBER_TAGS_QUERY = `
  select n.value::text as value, t.slug
  from number_tags n join tags t on t.id = n.tag_id
  where n.value = any($1)
  order by n.value, t.slug collate "C"`;

/** Every edge and join row, with the transaction that wrote it. */
const JOIN_ROWS_QUERY = `
  select 'tag_edges' as "table", source_node::text || '>' || target_node::text as pair, xmin::text as written from tag_edges
  union all select 'tag_oeis_sequences', tag_id::text || '>' || oeis_sequence_id, xmin::text from tag_oeis_sequences
  order by 1, 2`;

/** A fingerprint of the numbers step's rows. */
const ROWS_QUERY = `
  select 'numbers' as "table", count(*)::text as count, md5(string_agg(t::text, ',' order by t::text)) as rows from numbers t
  union all select 'number_tags', count(*)::text, md5(string_agg(t::text, ',' order by t::text)) from number_tags t
  union all select 'divisor_edges', count(*)::text, md5(string_agg(t::text, ',' order by t::text)) from divisor_edges t
  union all select 'aliquot_edges', count(*)::text, md5(string_agg(t::text, ',' order by t::text)) from aliquot_edges t
  order by 1`;

/** The transaction that wrote each numbers-step row. */
const TRANSACTIONS_QUERY = `
  select distinct "table", written from (
    select 'numbers' as "table", xmin::text as written from numbers
    union all select 'number_tags', xmin::text from number_tags
    union all select 'divisor_edges', xmin::text from divisor_edges
    union all select 'aliquot_edges', xmin::text from aliquot_edges
  ) as rows order by 1, 2`;

/** Locks on the app's tables that stop readers. */
const BLOCKING_LOCKS_QUERY = `
  select c.relname from pg_locks l
  join pg_class c on c.oid = l.relation
  join pg_namespace n on n.oid = c.relnamespace
  where l.mode = 'AccessExclusiveLock' and n.nspname in ('enumerrans', 'enumerrans_analytical')`;

/** A catalog row, as `CATALOG_QUERY` selects it. */
interface CatalogRow {
  readonly id: string;
  readonly slug: string;
  readonly table: string;
}

/** A table's fingerprint, as `ROWS_QUERY` selects it. */
interface FingerprintRow {
  readonly count: string;
  readonly rows: string;
  readonly table: string;
}

/** An edge or join row, as `JOIN_ROWS_QUERY` selects it. */
interface JoinRow {
  readonly pair: string;
  readonly table: string;
  readonly written: string;
}

/** The row counts, as `NUMBERS_QUERY` selects them. */
interface NumbersRow {
  readonly aliquotEdges: string;
  readonly divisorEdges: string;
  readonly numbers: string;
  readonly numberTags: string;
}

describe(IngestService, () => {
  let numbersIngestService: NumbersIngestService;

  let database: DatabaseTestingModule;
  let service: IngestService;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Every row a run writes, for comparing states. */
  const snapshot = async (): Promise<unknown[]> => [
    await database.dataSource.query<CatalogRow[]>(CATALOG_QUERY),
    await database.dataSource.query<JoinRow[]>(JOIN_ROWS_QUERY),
    await database.dataSource.query<NumbersRow[]>(NUMBERS_QUERY),
  ];

  /** The rows, read on another connection that will not wait. */
  const readRows = async (): Promise<FingerprintRow[]> =>
    await database.dataSource.transaction(async (manager) => {
      await manager.query("set local lock_timeout = '2s'");

      return await manager.query<FingerprintRow[]>(ROWS_QUERY);
    });

  beforeAll(async () => {
    ({ instance: numbersIngestService } = await buildTestingModule(
      NumbersIngestService,
      {
        providers: [
          ClassifyService,
          DivisorsService,
          SievesService,
          FriendlinessService,
          SequencesService,
        ],
      },
    ));

    database = await startDatabaseTestingModule({
      database: EnumerransDatabaseModule,
      entities: [...ENUMERRANS_DATABASE_ENTITIES],
      imports: [LoggerModule],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
      providers: [
        CatalogIngestService,
        IngestService,
        NumbersIngestService,
        ClassifyService,
        DivisorsService,
        SievesService,
        FriendlinessService,
        SequencesService,
      ],
    });
    // A test runs the analytical job's command itself, so the schedule must not.
    await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);
    service = database.module.get(IngestService);
    await service.ingest(100);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("puts the expected count of numbers under each tag", async () => {
    expect.hasAssertions();

    const [row] = await database.dataSource.query<{ counts: string }[]>(
      `select string_agg(slug || ':' || count, ' ' order by slug collate "C") as counts
       from (
         select t.slug, count(distinct n.value) as count from tags t
         join tag_trees r on r.ancestor_id = t.id
         left join number_tags n on n.tag_id = r.descendant_id
         where t.slug = any($1) group by t.slug
       ) as counted`,
      [TAG_COUNTS_AT_100.split(" ").map((pair) => pair.split(":")[0])],
    );

    expect(row?.counts).toBe(TAG_COUNTS_AT_100);
  });

  it("links 6 to each tag it carries once, perfect among them", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ slug: string }[]>(
      NUMBER_TAGS_QUERY,
      [[6]],
    );
    // Friendliness depends on the range, so 6 is computed in the range ingested.
    const carried = numbersIngestService.numberRows(
      numbersIngestService.compute(100),
      6,
      6,
    ).numbers[0]?.tags;

    expect(rows.filter(({ slug }) => slug === "perfect")).toHaveLength(1);
    expect(rows.map(({ slug }) => slug)).toStrictEqual(
      [...(carried ?? [])].toSorted(),
    );
  });

  it("links no number to a branch whose members come through tag_trees", async () => {
    expect.hasAssertions();

    const [linked] = await database.dataSource.query<{ count: string }[]>(
      "select count(*)::text as count from number_tags n join tags t on t.id = n.tag_id where t.slug = 'in-a-loop'",
    );
    const [reached] = await database.dataSource.query<{ count: string }[]>(
      `select count(distinct n.value)::text as count from number_tags n
       join tag_trees r on r.descendant_id = n.tag_id
       join tags t on t.id = r.ancestor_id where t.slug = 'in-a-loop'`,
    );

    expect(linked?.count).toBe("0");
    expect(Number(reached?.count)).toBeGreaterThan(0);
  });

  it("leaves no stale link on a second run", async () => {
    expect.hasAssertions();

    const links = async (): Promise<unknown> =>
      await database.dataSource.query(
        "select value::text as value, tag_id from number_tags order by number_tags.value, tag_id",
      );
    const before = await links();
    await database.dataSource.query(
      "insert into number_tags (value, tag_id) select v, id from tags, (values (7), (101)) as stale(v) where slug = 'abundant'",
    );

    await service.ingest(100);

    await expect(links()).resolves.toStrictEqual(before);
  });

  // A tag added without a migration that adds its column fails here.
  it("copies one boolean column per tag, true for each number under it", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ column: string }[]>(
      `select attname as "column" from pg_attribute
       where attrelid = 'enumerrans_analytical.numbers'::regclass
         and atttypid = 'boolean'::regtype and not attisdropped`,
    );

    expect(rows.map(({ column }) => column).toSorted()).toStrictEqual(
      [
        ...TAGS.map(({ slug }) => slug.replaceAll("-", "_")),
        ...RETIRED_COLUMNS,
      ].toSorted(),
    );

    // The analytical ingest's job, run here rather than on its schedule.
    const admin = new DataSource({
      type: "postgres",
      ...database.container.admin,
    });
    await admin.initialize();
    try {
      const [scheduled] = await admin.query<{ command: string }[]>(
        "select command from cron.job where jobname = $1",
        [ANALYTICAL_INGEST_JOB],
      );
      await database.dataSource.query(scheduled?.command ?? "missing job");
    } finally {
      await admin.destroy();
    }

    const copied = await database.dataSource.query<Record<string, unknown>[]>(
      "select * from enumerrans_analytical.numbers",
    );
    const linked = await database.dataSource.query<
      { count: string; slug: string }[]
    >(
      `select t.slug, count(distinct n.value)::text as count from number_tags n
       join tag_trees r on r.descendant_id = n.tag_id
       join tags t on t.id = r.ancestor_id group by t.slug`,
    );
    const expected = new Map(
      linked.map(({ count, slug }) => [slug, Number(count)]),
    );
    const counts = TAGS.map(({ slug }) => [
      slug,
      copied.filter((row) => row[slug.replaceAll("-", "_")] === true).length,
    ]);

    expect(counts).toStrictEqual(
      TAGS.map(({ slug }) => [slug, expected.get(slug) ?? 0]),
    );
    expect(expected.size).toBeGreaterThan(TAGS.length / 2);
  });

  it.each([
    ["deletes", 100, 50],
    ["inserts", 50, 100],
  ])(
    "never blocks a reader while its %s are uncommitted",
    async (_writes, from, to) => {
      expect.hasAssertions();

      await service.ingest(from);
      const before = await readRows();
      const numbers = database.module.get(NumbersIngestService);
      const write = numbers.write.bind(numbers);
      let during: unknown;
      let locks: unknown;
      vi.spyOn(numbers, "write").mockImplementationOnce(async (...options) => {
        await write(...options);
        during = await readRows();
        locks = await database.dataSource.query(BLOCKING_LOCKS_QUERY);
      });

      await service.ingest(to);

      expect(during).toStrictEqual(before);
      expect(locks).toStrictEqual([]);
      await expect(readRows()).resolves.not.toStrictEqual(before);

      await service.ingest(100);
    },
  );

  it("leaves the rows a fresh ingest of a smaller maximum would write", async () => {
    expect.hasAssertions();

    await service.ingest(50);
    const fewer = await readRows();
    await database.dataSource.query(
      "truncate aliquot_edges, divisor_edges, number_tags, numbers",
    );
    await service.ingest(50);

    await expect(readRows()).resolves.toStrictEqual(fewer);

    await service.ingest(100);
  });

  it("writes no row that has not changed on a rerun", async () => {
    expect.hasAssertions();

    await service.ingest(100);
    const written =
      await database.dataSource.query<unknown[]>(TRANSACTIONS_QUERY);

    await service.ingest(100);

    await expect(
      database.dataSource.query<unknown[]>(TRANSACTIONS_QUERY),
    ).resolves.toStrictEqual(written);
  });

  it("writes every column of a number's row", async () => {
    expect.hasAssertions();

    await service.ingest(840);
    const values = [12, 25, 276, 840];
    const rows = await database.dataSource.query<object[]>(
      "select * from numbers where value = any($1) order by value",
      [values],
    );
    const source = numbersIngestService.compute(840);

    expect(
      rows.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([column, value]: [string, unknown]) => [
            column.replaceAll(/_(\w)/gu, (_match, next: string) =>
              next.toUpperCase(),
            ),
            value,
          ]),
        ),
      ),
    ).toStrictEqual(
      values.map(
        (value) => numbersIngestService.ingestedNumber(value, source).row,
      ),
    );

    await service.ingest(100);
  });

  it("repairs a changed, a missing and a stray row", async () => {
    expect.hasAssertions();

    await service.ingest(840);
    const rows = await readRows();
    await database.dataSource.query(
      "update numbers set aliquot_length = null, quasi_aliquot_length = null where value = 25",
    );
    await database.dataSource.query(
      "update numbers set aliquot_length = 1, quasi_aliquot_length = 999 where value = 840",
    );
    // Rows below 1, which no maximum holds.
    await database.dataSource.query(
      `insert into numbers select (jsonb_populate_record(n, '{"value": 0}')).* from numbers n where value = 1`,
    );
    await database.dataSource.query(
      `insert into numbers select (jsonb_populate_record(n, '{"value": -1}')).* from numbers n where value = 1`,
    );
    await database.dataSource.query(
      "insert into number_tags (value, tag_id) select v, id from tags, (values (0), (-1)) as stray(v) where slug = 'abundant'",
    );
    await database.dataSource.query(
      "insert into divisor_edges (source, target) values (-1, 0)",
    );
    await database.dataSource.query(
      "insert into aliquot_edges (kind, source, target) values ('aliquot', 0, 1)",
    );
    await database.dataSource.query(
      "update numbers set divisor_sum = 1 where value = 12",
    );
    await database.dataSource.query(
      "delete from divisor_edges where target = 30",
    );
    await database.dataSource.query(
      "insert into divisor_edges (source, target) values (7, 30)",
    );
    await database.dataSource.query(
      "update aliquot_edges set target = 1 where source = 95",
    );

    await service.ingest(840);

    await expect(readRows()).resolves.toStrictEqual(rows);

    await service.ingest(100);
  });

  // 15,000 is in the second chunk, after that chunk's numbers are written.
  it(
    "leaves every table as it was when a later chunk fails part way",
    async () => {
      expect.hasAssertions();

      await service.ingest(100);
      const before = [await readRows(), await snapshot()];
      await database.dataSource.query(
        "alter table divisor_edges add constraint injected_failure check (target <> 15000) not valid",
      );

      try {
        await expect(service.ingest(25_000)).rejects.toThrow(
          "injected_failure",
        );
        await expect(
          Promise.all([readRows(), snapshot()]),
        ).resolves.toStrictEqual(before);
      } finally {
        await database.dataSource.query(
          "alter table divisor_edges drop constraint injected_failure",
        );
      }
    },
    CONTAINER_TIMEOUT_MILLISECONDS,
  );

  // 840 passes our limit, and Garambois's database has it ending.
  it("shows the fate of a sequence known to end past our limit, without a length", async () => {
    expect.hasAssertions();

    await service.ingest(840);
    const rows = await database.dataSource.query<unknown[]>(
      `select n.aliquot_length as length, t.slug from numbers n
       join number_tags l on l.value = n.value
       join tags t on t.id = l.tag_id
       where n.value = 840 and t.slug = 'terminates'`,
    );

    expect(rows).toStrictEqual([{ length: null, slug: "terminates" }]);

    await service.ingest(100);
  });

  it("walks the divisor edges from 12 to its divisors 1, 2, 3, 4 and 6", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ value: string }[]>(
      `with recursive divisors(value) as (
         select source from divisor_edges where target = 12
         union
         select e.source from divisor_edges e join divisors d on e.target = d.value
       )
       select value::text as value from divisors order by value`,
    );

    expect(rows.map(({ value }) => value)).toStrictEqual([
      "1",
      "2",
      "3",
      "4",
      "6",
    ]);
  });

  it("points the aliquot edge of 95 at its aliquot sum 25", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ target: string }[]>(
      "select target::text as target from aliquot_edges where source = 95 and kind = 'aliquot'",
    );

    expect(rows).toStrictEqual([{ target: "25" }]);
  });

  it("keeps the catalog ids, the join rows and the row counts on a second run", async () => {
    expect.hasAssertions();

    const catalog =
      await database.dataSource.query<CatalogRow[]>(CATALOG_QUERY);
    const joins = await database.dataSource.query<JoinRow[]>(JOIN_ROWS_QUERY);
    const counts = await database.dataSource.query<NumbersRow[]>(NUMBERS_QUERY);

    expect(catalog).not.toHaveLength(0);
    expect(joins).not.toHaveLength(0);
    expect(counts).not.toHaveLength(0);

    await service.ingest(100);

    await expect(
      database.dataSource.query<CatalogRow[]>(CATALOG_QUERY),
    ).resolves.toStrictEqual(catalog);
    await expect(
      database.dataSource.query<JoinRow[]>(JOIN_ROWS_QUERY),
    ).resolves.toStrictEqual(joins);
    await expect(
      database.dataSource.query<NumbersRow[]>(NUMBERS_QUERY),
    ).resolves.toStrictEqual(counts);
  });

  it("rolls back the catalog and numbers when a write after the catalog fails", async () => {
    expect.hasAssertions();

    // A retired tag with a number, so its delete must roll back too.
    await database.dataSource.query(
      "insert into tags (slug, name, note) values ('perfection-family', 'Perfection family', 'Retired.')",
    );
    await database.dataSource.query(
      "insert into number_tags (value, tag_id) select 6, id from tags where slug = 'perfection-family'",
    );
    const before = await snapshot();
    const numbers = database.module.get(NumbersIngestService);
    const write = numbers.write.bind(numbers);
    vi.spyOn(numbers, "write").mockImplementationOnce(async (...options) => {
      await write(...options);
      throw new Error("injected failure");
    });

    try {
      await expect(service.ingest(50)).rejects.toThrow("injected failure");
      await expect(snapshot()).resolves.toStrictEqual(before);
    } finally {
      await database.dataSource.query(
        "delete from tags where slug = 'perfection-family'",
      );
    }
  });

  it("gives every metric the root of its expression tree", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ linked: string }[]>(
      "select count(*)::text as linked from metrics m join metric_expressions e on e.id = m.expression_id",
    );

    expect(rows).toStrictEqual([{ linked: "2" }]);
  });
});
