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

import { DEFAULT_SEQUENCE_CAPS, TAGS } from "@codebase/enumerrans-core";
import {
  ENUMERRANS_DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
  EnumerransDatabaseModule,
} from "@codebase/enumerrans-db";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { IngestService } from "./ingest.service";
import { CatalogIngestService } from "./modules/catalog-ingest/catalog-ingest.service";
import { FiltersIngestService } from "./modules/filters-ingest/filters-ingest.service";
import { membersByTagOf } from "./modules/filters-ingest/filters-ingest.utilities";
import { NumbersIngestService } from "./modules/numbers-ingest/numbers-ingest.service";
import { numberRows } from "./modules/numbers-ingest/numbers-ingest.utilities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Every catalog row's id, to prove a rerun keeps it. */
const CATALOG_QUERY = `
  select 'tags' as "table", slug, id::text as id from tags
  union all select 'groups', slug, id::text from groups
  union all select 'measures', slug, id::text from measures
  union all select 'metrics', slug, id::text from metrics
  union all select 'metric_expressions', path, id::text from metric_expressions
  union all select 'oeis', id, id from oeis_sequences
  order by 1, 2`;

/** Every filter's count, to prove a rerun keeps it. */
const FILTER_COUNTS_QUERY = `
  select g.slug as "group", f.slug, f.count::text as count
  from filters f join groups g on g.id = f.group_id
  order by 1, 2`;

/** Row counts of the number tables. */
const NUMBERS_QUERY = `
  select
    (select count(*) from numbers)::text as numbers,
    (select count(*) from divisor_edges)::text as "divisorEdges",
    (select count(*) from aliquot_edges)::text as "aliquotEdges",
    (select count(*) from number_tags)::text as "numberTags"`;

/** Each group's filter counts at 100, as `main` computed them. */
const COUNTS_AT_100 = {
  abundance:
    "abundant:22 deficient:76 perfect:2 primitive-abundant:3 quasi-abundant:22 quasi-deficient:78 weird:1",
  "abundancy-by-0-1":
    "1-0:22 1-1:2 1-2:7 1-3:6 1-4:7 1-5:12 1-6:5 1-7:4 1-8:7 1-9:4 2-0:4 2-1:6 2-2:3 2-3:2 2-4:1 2-5:3 2-6:3 2-7:1 2-8:1",
  "abundancy-by-0-5": "1-0:44 1-5:32 2-0:16 2-5:8",
  "abundancy-by-1": "1:76 2:24",
  "abundancy-records":
    "colossally-abundant:4 highly-composite:9 robin-violator:18 superabundant:9",
  "aliquot-fate":
    "amicable:0 aspiring:2 perfect:2 sociable:0 socially-aspiring:0 terminates:96 unresolved:0",
  "aliquot-length-value":
    "0:2 10:1 11:2 12:1 13:1 14:1 15:1 1:2 2:26 3:15 4:14 5:11 6:8 7:8 8:2 9:5",
  "aliquot-sum-by-100": "0-99:93 100-199:7",
  "aliquot-sum-by-1000": "0-999:100",
  "divisor-count-value": "10:2 12:5 1:1 2:25 3:4 4:32 5:2 6:16 7:1 8:10 9:2",
  "divisor-sum-by-100": "0-99:68 100-199:28 200-299:4",
  "divisor-sum-by-1000": "0-999:100",
  friendliness: "friendliness-unknown:41 friendly:4 solitary:55",
  "number-hundreds": "1-99:99 100-199:1",
  "number-tens":
    "1-9:9 10-19:10 100-109:1 20-29:10 30-39:10 40-49:10 50-59:10 60-69:10 70-79:10 80-89:10 90-99:10",
  "number-thousands": "1-999:100",
  "perfection-family":
    "almost-perfect:7 bi-unitary-perfect:3 harmonic:3 hemi-perfect:2 infinitary-perfect:3 multi-perfect:2 near-perfect:7 quad-perfect:0 semi-perfect:23 sublime:1 tri-perfect:0 unitary-perfect:3",
  primality: "composite:74 mersenne-prime:3 prime:25 unit:1",
  "quasi-aliquot-fate":
    "betrothed:2 quasi-aspiring:0 quasi-perfect:0 quasi-sociable:0 quasi-socially-aspiring:1 quasi-terminates:97 quasi-unresolved:0",
  "quasi-aliquot-length-value":
    "0:1 10:1 1:27 2:17 3:11 4:9 5:13 6:12 7:6 8:2 9:1",
  "quasi-untouchable": "quasi-untouchable:5",
  "unitary-divisor-count-value": "1:1 2:35 4:56 8:8",
  untouchable: "untouchable:5",
};

/** Each number's tags, by slug, for the given numbers. */
const NUMBER_TAGS_QUERY = `
  select n.value::text as value, t.slug
  from number_tags n join tags t on t.id = n.tag_id
  where n.value = any($1)
  order by n.value, t.slug collate "C"`;

/** Every edge and join row, with the transaction that wrote it. */
const JOIN_ROWS_QUERY = `
  select 'tag_edges' as "table", source_node::text || '>' || target_node::text as pair, xmin::text as written from tag_edges
  union all select 'group_edges', source_node::text || '>' || target_node::text, xmin::text from group_edges
  union all select 'tag_oeis_sequences', tag_id::text || '>' || oeis_sequence_id, xmin::text from tag_oeis_sequences
  union all select 'group_oeis_sequences', group_id::text || '>' || oeis_sequence_id, xmin::text from group_oeis_sequences
  order by 1, 2`;

/** A catalog row, as `CATALOG_QUERY` selects it. */
interface CatalogRow {
  readonly id: string;
  readonly slug: string;
  readonly table: string;
}

/** A filter count, as `FILTER_COUNTS_QUERY` selects it. */
interface CountRow {
  readonly count: string;
  readonly group: string;
  readonly slug: string;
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
  let database: DatabaseTestingModule;
  let service: IngestService;

  /** A filter's count in its group, or undefined. */
  const countOf = async (
    group: string,
    slug: string,
  ): Promise<string | undefined> => {
    const rows = await database.dataSource.query<{ count: string }[]>(
      "select f.count::text as count from filters f join groups g on g.id = f.group_id where g.slug = $1 and f.slug = $2",
      [group, slug],
    );

    return rows[0]?.count;
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Every row a run writes, for comparing states. */
  const snapshot = async (): Promise<unknown[]> => [
    await database.dataSource.query<CatalogRow[]>(CATALOG_QUERY),
    await database.dataSource.query<JoinRow[]>(JOIN_ROWS_QUERY),
    await database.dataSource.query<NumbersRow[]>(NUMBERS_QUERY),
    await database.dataSource.query<CountRow[]>(FILTER_COUNTS_QUERY),
  ];

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      analytical: true,
      database: EnumerransDatabaseModule,
      entities: [...ENUMERRANS_DATABASE_ENTITIES],
      extensions: ["roaringbitmap"],
      imports: [LoggerModule],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
      providers: [
        CatalogIngestService,
        FiltersIngestService,
        IngestService,
        NumbersIngestService,
      ],
    });
    service = database.module.get(IngestService);
    await service.ingest(100);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("keeps every group's filter counts as main had them", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<
      { counts: string; group: string }[]
    >(
      `select g.slug as "group", string_agg(f.slug || ':' || f.count, ' ' order by (f.slug || ':' || f.count) collate "C") as counts
       from filters f join groups g on g.id = f.group_id group by g.slug`,
    );

    expect(
      Object.fromEntries(rows.map(({ counts, group }) => [group, counts])),
    ).toStrictEqual(COUNTS_AT_100);
  });

  it("links 6 to each tag it carries once, perfect among them", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ slug: string }[]>(
      NUMBER_TAGS_QUERY,
      [[6]],
    );
    // Friendliness depends on the range, so 6 is computed in the range ingested.
    const carried = numberRows(100, DEFAULT_SEQUENCE_CAPS).numbers[5]?.tags;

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
      TAGS.map(({ slug }) => slug.replaceAll("-", "_")).toSorted(),
    );

    // The analytical ingest's job, run here rather than on its schedule.
    const job = "ingest_analytical_data/enumerrans_testing/enumerrans";
    const admin = new DataSource({
      type: "postgres",
      ...database.container.admin,
    });
    await admin.initialize();
    try {
      await admin.query(
        "update cron.job set active = false where jobname = $1",
        [job],
      );
      const [scheduled] = await admin.query<{ command: string }[]>(
        "select command from cron.job where jobname = $1",
        [job],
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

  it("counts the primes up to 100 in the prime filter", async () => {
    expect.hasAssertions();

    await expect(countOf("primality", "prime")).resolves.toBe("25");
  });

  it("counts the abundant numbers up to 100 in the abundant filter", async () => {
    expect.hasAssertions();

    await expect(countOf("abundance", "abundant")).resolves.toBe("22");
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

  it("keeps the catalog ids, the join rows and the filter counts on a second run", async () => {
    expect.hasAssertions();

    const catalog =
      await database.dataSource.query<CatalogRow[]>(CATALOG_QUERY);
    const joins = await database.dataSource.query<JoinRow[]>(JOIN_ROWS_QUERY);
    const counts =
      await database.dataSource.query<CountRow[]>(FILTER_COUNTS_QUERY);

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
      database.dataSource.query<CountRow[]>(FILTER_COUNTS_QUERY),
    ).resolves.toStrictEqual(counts);
  });

  it("rolls back the catalog, numbers and filters when a write after the catalog fails", async () => {
    expect.hasAssertions();

    const before = await snapshot();
    const filters = database.module.get(FiltersIngestService);
    vi.spyOn(filters, "write").mockRejectedValueOnce(
      new Error("injected failure"),
    );

    await expect(service.ingest(50)).rejects.toThrow("injected failure");
    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("gives every metric the root of its expression tree", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ linked: string }[]>(
      "select count(*)::text as linked from metrics m join metric_expressions e on e.id = m.expression_id",
    );

    expect(rows).toStrictEqual([{ linked: "2" }]);
  });

  it("gives each tag a group names a filter", async () => {
    expect.hasAssertions();

    await expect(countOf("abundance", "deficient")).resolves.toBeDefined();
    await expect(countOf("abundance", "perfect")).resolves.toBeDefined();
  });

  it("stores a tag filter's members as the numbers carrying the tag", async () => {
    expect.hasAssertions();

    const { numbers } = numberRows(100, DEFAULT_SEQUENCE_CAPS);
    const carrying = membersByTagOf(numbers).get("abundant") ?? [];
    const [parent] = await database.dataSource.query<
      { count: string; members: number[] }[]
    >(
      "select f.count::text as count, rb_to_array(f.numbers) as members from filters f join groups g on g.id = f.group_id where g.slug = 'abundance' and f.slug = 'abundant'",
    );

    expect(carrying.length).toBeGreaterThan(0);
    expect(Number(parent?.count)).toBe(carrying.length);
    expect(parent?.members).toStrictEqual(carrying);
  });

  it("gives a tag with no members a filter of count 0 and an empty bitmap", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<
      { cardinality: string; count: string }[]
    >(
      "select f.count::text as count, rb_cardinality(f.numbers)::text as cardinality from filters f where f.slug = 'quasi-perfect'",
    );

    expect(rows).toStrictEqual([{ cardinality: "0", count: "0" }]);
  });
});
