import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { DEFAULT_SEQUENCE_CAPS } from "@codebase/enumerunt-core";
import {
  ENUMERUNT_DATABASE_ENTITIES,
  ENUMERUNT_DATABASE_MIGRATIONS,
  EnumeruntDatabaseModule,
} from "@codebase/enumerunt-db";
import { LoggerModule } from "@codebase/observability";
import {
  ROARINGBITMAP_DOCKERFILE,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { IngestService } from "./ingest.service";
import { membersBeneath, membersByTagOf, numberRows } from "./ingest.utilities";
import { CatalogIngestService } from "./modules/catalog/catalog-ingest.service";
import { FiltersIngestService } from "./modules/filters/filters-ingest.service";
import { NumbersIngestService } from "./modules/numbers/numbers-ingest.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Every catalog row's slug or path, and id, so a rerun can prove the ids stayed. */
const CATALOG_QUERY = `
  select 'tags' as "table", slug, id::text as id from tags
  union all select 'groups', slug, id::text from groups
  union all select 'measures', slug, id::text from measures
  union all select 'metrics', slug, id::text from metrics
  union all select 'metric_expressions', path, id::text from metric_expressions
  union all select 'oeis', id, id from oeis_sequences
  order by 1, 2`;

/** Every filter's group, slug and count, so a rerun can prove the counts stayed. */
const FILTER_COUNTS_QUERY = `
  select g.slug as "group", f.slug, f.count::text as count
  from filters f join groups g on g.id = f.group_id
  order by 1, 2`;

/** The number of rows in each table a run writes from the numbers. */
const NUMBERS_QUERY = `
  select
    (select count(*) from numbers)::text as numbers,
    (select count(*) from divisor_edges)::text as "divisorEdges",
    (select count(*) from aliquot_edges)::text as "aliquotEdges"`;

/**
 * Every edge and join row, with the transaction that wrote it. A row a rerun
 * keeps keeps its `written`; one it rewrites gets a new transaction id.
 */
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
}

describe(IngestService, () => {
  let database: DatabaseTestingModule;
  let service: IngestService;

  /** The count of one filter in one group, or undefined when it does not exist. */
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

  /** The state one run writes: every catalog, join, number, edge and filter row. */
  const snapshot = async (): Promise<unknown[]> => [
    await database.dataSource.query<CatalogRow[]>(CATALOG_QUERY),
    await database.dataSource.query<JoinRow[]>(JOIN_ROWS_QUERY),
    await database.dataSource.query<NumbersRow[]>(NUMBERS_QUERY),
    await database.dataSource.query<CountRow[]>(FILTER_COUNTS_QUERY),
  ];

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: EnumeruntDatabaseModule,
      dockerfile: ROARINGBITMAP_DOCKERFILE,
      entities: [...ENUMERUNT_DATABASE_ENTITIES],
      extensions: ["roaringbitmap"],
      imports: [LoggerModule],
      migrations: [...ENUMERUNT_DATABASE_MIGRATIONS],
      project: "enumerunt",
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

  it("gives each root's children a tag filter", async () => {
    expect.hasAssertions();

    await expect(countOf("abundance", "deficient")).resolves.toBeDefined();
    await expect(countOf("abundance", "perfect")).resolves.toBeDefined();
  });

  it("stores a parent tag's filter as the union of its descendants' members", async () => {
    expect.hasAssertions();

    const { numbers } = numberRows(100, DEFAULT_SEQUENCE_CAPS);
    const union = membersBeneath("abundant", membersByTagOf(numbers)).toSorted(
      (a, b) => a - b,
    );
    const [parent] = await database.dataSource.query<
      { count: string; members: number[] }[]
    >(
      "select f.count::text as count, rb_to_array(f.numbers) as members from filters f join groups g on g.id = f.group_id where g.slug = 'abundance' and f.slug = 'abundant'",
    );

    expect(union.length).toBeGreaterThan(0);
    expect(Number(parent?.count)).toBe(union.length);
    expect(parent?.members).toStrictEqual(union);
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
