import { GraphQLError } from "graphql";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ATTRIBUTES,
  BUCKETS,
  BucketsService,
  CARRIED_BRANCHES,
  childrenOf,
  FIELDS,
} from "@codebase/enumerrans-core";
import { ConditionOperator, QueryRootsService } from "@codebase/interface";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  INGESTED_MAXIMUM,
  startNumbersDatabase,
} from "../../../testing/enumerrans-application";
import { RequestsService } from "../requests/requests.service";

import { FractionService } from "./modules/numbers-map/modules/fraction/fraction.service";
import { NumbersMapService } from "./modules/numbers-map/numbers-map.service";
import { NumbersPagingService } from "./modules/numbers-paging/numbers-paging.service";
import { NumbersQueryModule } from "./numbers-query.module";
import { NumbersQueryService } from "./numbers-query.service";

import type {
  FilterTreeNode,
  NumbersQueryRequest,
} from "../requests/requests.types";
import type { NumbersRelation, NumbersStatement } from "./numbers-query.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

// Narrow enough that 300 numbers fill many buckets, so paging crosses them.
vi.mock("./modules/numbers-paging/numbers-paging.constants", () => ({
  ABUNDANCY_BUCKETS_PER_WHOLE: 8,
  KEY_BUCKET_WIDTH: 16,
  LOW_KEY_LIMIT: 4,
  TIE_BUCKET_WIDTH: 32,
}));

/** Every ingested number. */
const ALL = Array.from({ length: INGESTED_MAXIMUM }, (_, index) => index + 1);

/** A page holding every number or heading. */
const EVERYTHING = { limit: INGESTED_MAXIMUM, offset: 0 };

/** A row of the level statement, with a key per metric asked. */
interface LevelRow {
  readonly count: null | number;
  readonly [metric: string]: null | number | string;
  readonly slug: null | string;
  readonly total: number;
}

/** A row of the numbers statement. */
interface NumbersRow {
  readonly id: null | string;
  readonly total: number;
}

/** A BETWEEN leaf. */
function between(field: string, start: string, end: string): FilterTreeNode {
  return {
    condition: {
      field,
      operator: ConditionOperator.BETWEEN,
      values: [start, end],
    },
  };
}

/** How many numbers each heading slug holds. */
function countsBy(slugOf: (value: number) => string): [string, number][] {
  const counts = new Map<string, number>();
  for (const value of ALL) {
    const slug = slugOf(value);
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }

  return [...counts];
}

/** The divisors of n, by trial division. */
function divisorsOf(value: number): number[] {
  return ALL.filter((candidate) => value % candidate === 0);
}

/** An IS leaf. */
function is(field: string, ...values: string[]): FilterTreeNode {
  return { condition: { field, operator: ConditionOperator.IS, values } };
}

/** sigma(n). */
function sigma(value: number): number {
  return divisorsOf(value).reduce((sum, divisor) => sum + divisor, 0);
}

describe(NumbersQueryService, { timeout: 120_000 }, () => {
  let analyticalIngestService: AnalyticalIngestService;

  let numbersMapService: NumbersMapService;

  let database: DatabaseTestingModule;
  let requestsService: RequestsService;
  let service: NumbersQueryService;

  beforeAll(async () => {
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    ({ instance: numbersMapService } = await buildTestingModule(
      NumbersMapService,
      {
        providers: [
          NumbersPagingService,
          RequestsService,
          BucketsService,
          FractionService,
          QueryRootsService,
        ],
      },
    ));

    database = await startNumbersDatabase([NumbersQueryModule]);
    requestsService = database.module.get(RequestsService, { strict: false });
    service = database.module.get(NumbersQueryService, { strict: false });
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  /** The rows Postgres and DuckDB must both give for one compiled statement. */
  async function run<Row extends object>(
    compile: (relation: NumbersRelation) => Promise<NumbersStatement>,
  ): Promise<Row[]> {
    const source = await compile("enumerrans_analytical.numbers_source");
    const analyticalStatement = await compile("enumerrans_analytical.numbers");
    // Postgres appends the sort itself, as `AnalyticalIngestService.query` does.
    const transactional = await database.dataSource.query<Row[]>(
      `${source.sql}\norder by ${source.sort.join(", ")}`,
      source.parameters,
    );
    const analytical = await analyticalIngestService.query<Row>(
      database.dataSource,
      analyticalStatement,
      analyticalStatement.parameters,
    );

    expect(analytical).toStrictEqual(transactional);

    return analytical;
  }

  /** The level's rows, without the numbers its path holds. */
  async function level(
    request: Partial<NumbersQueryRequest>,
  ): Promise<LevelRow[]> {
    const rows = await levelWithItems(request);

    return rows.map(
      (row) =>
        Object.fromEntries(
          Object.entries(row).filter(([column]) => column !== "items"),
        ) as LevelRow,
    );
  }

  /** The level statement's rows, whole. */
  async function levelWithItems(
    request: Partial<NumbersQueryRequest>,
  ): Promise<(LevelRow & { readonly items: number })[]> {
    return run(async (relation) =>
      service.compileLevel({ page: EVERYTHING, ...request }, relation),
    );
  }

  /** Each heading and its count, in order. */
  async function headings(
    request: Partial<NumbersQueryRequest>,
  ): Promise<[string, number][]> {
    const rows = await level(request);

    return rows.flatMap(({ count, slug }): [string, number][] =>
      slug === null || count === null ? [] : [[slug, count]],
    );
  }

  /** The page's numbers, and the total. */
  async function numbers(
    request: Partial<NumbersQueryRequest>,
  ): Promise<{ total: number | undefined; values: number[] }> {
    const rows = await run<NumbersRow>(async (relation) =>
      service.compileNumbers({ page: EVERYTHING, ...request }, relation),
    );

    return {
      total: rows[0]?.total,
      values: rows.flatMap(({ id }) => (id === null ? [] : [Number(id)])),
    };
  }

  describe("a root in the filter", () => {
    const own = ATTRIBUTES.flatMap((attribute) =>
      "values" in attribute && attribute.root === "perfection"
        ? [...attribute.values]
        : [],
    );

    /** How many numbers meet the SQL, read straight from their tag columns. */
    async function counted(where: string): Promise<number> {
      const [row] = await database.dataSource.query<{ count: number }[]>(
        `select (count(*))::integer as "count" from enumerrans_analytical.numbers_source as n where ${where}`,
      );

      return row?.count ?? 0;
    }

    /** SQL holding the numbers with any of the values. */
    function holding(values: readonly string[]): string {
      const columns = values.map(
        (value) => `n."${value.replaceAll("-", "_")}"`,
      );

      return `(${columns.join(" or ")})`;
    }

    /** How many numbers the API lists for `ANY` on the root. */
    async function listed(
      exceptions: string[],
      isReversed = false,
    ): Promise<number | undefined> {
      const condition = {
        condition: {
          field: "perfection",
          operator: ConditionOperator.ANY,
          values: exceptions,
        },
      };
      const { request } = requestsService.toQueryRequest({
        filtering: { root: isReversed ? { not: condition } : condition },
        pagination: { page: 1, size: 1 },
      });
      const { total } = await numbers(
        request.filter === undefined ? {} : { filter: request.filter },
      );

      return total;
    }

    it("holds the numbers with any of its values", async () => {
      expect.hasAssertions();

      const expected = await counted(holding(own));

      expect(expected).toBeGreaterThan(0);
      expect(expected).toBeLessThan(INGESTED_MAXIMUM);
      await expect(listed([])).resolves.toBe(expected);
      await expect(listed([], true)).resolves.toBe(INGESTED_MAXIMUM - expected);
    });

    it("hides everything holding an exception", async () => {
      expect.hasAssertions();

      const expected = await counted(
        `${holding(own)} and not ${holding(["perfect"])}`,
      );

      expect(expected).toBeLessThan(await counted(holding(own)));
      await expect(listed(["perfect"])).resolves.toBe(expected);
      await expect(listed(["perfect"], true)).resolves.toBe(
        INGESTED_MAXIMUM - expected,
      );
    });

    it("refuses an exception none of its attributes lists", async () => {
      expect.hasAssertions();

      await expect(listed(["prime"])).rejects.toThrow(
        "prime is not a value of",
      );
      await expect(listed(["unheard-of"])).rejects.toThrow("unheard-of");
    });
  });

  describe("headings", () => {
    const listed = ATTRIBUTES.flatMap((attribute) =>
      "values" in attribute ? [attribute] : [],
    );

    it.each([...listed, ...BUCKETS].map(({ slug }) => slug))(
      "counts each heading of %s as opening it lists",
      async (slug) => {
        expect.hasAssertions();

        const found = await headings({ levels: [slug] });

        expect(found.length).toBeGreaterThan(0);

        for (const [heading, count] of found) {
          const opened = await numbers({
            levels: [slug],
            path: [`${slug}/${heading}`],
          });

          expect(opened.total).toBe(count);
          expect(count).toBeGreaterThan(0);
        }
      },
    );

    it.each(listed.map(({ slug, values }) => [slug, values] as const))(
      "counts every chosen heading beneath %s as opening it lists",
      async (slug, values) => {
        expect.hasAssertions();

        const chosen = [...values, "other"]
          .filter((value) => numbersMapService.isEnabled(value))
          .map((value) => `${slug}/${value}`);
        const found = await headings({
          chosenHeadings: chosen,
          levels: [slug],
        });

        const counts = new Map(found);

        // Over what was chosen, so a heading that went missing is noticed.
        for (const path of chosen) {
          const opened = await numbers({ levels: [slug], path: [path] });

          expect([path, opened.total]).toStrictEqual([
            path,
            counts.get(path.slice(slug.length + 1)) ?? 0,
          ]);
        }
      },
    );

    it("finds numbers carrying exactly the carried branches themselves", async () => {
      expect.hasAssertions();

      const rows = await database.dataSource.query<{ slug: string }[]>(
        `select distinct t.slug from enumerrans.number_tags n join enumerrans.tags t on t.id = n.tag_id`,
      );
      const linked = rows
        .map(({ slug }) => slug)
        .filter((slug) => childrenOf(slug).length > 0);

      expect(linked.toSorted()).toStrictEqual([...CARRIED_BRANCHES].toSorted());
    });

    it("counts a number once under each child, however often it reaches one", async () => {
      expect.hasAssertions();

      // sigma(n) = 12 for 6 and 11 alone.
      const filter = between("divisor-sum", "12", "12");

      // 6 reaches chosen-divisors through more than one of its tags.
      await expect(
        numbers({
          filter: {
            and: [
              filter,
              is("chosen-divisor-type", "semi-perfect"),
              is("chosen-divisor-type", "unitary-perfect"),
            ],
          },
        }),
      ).resolves.toStrictEqual({ total: 1, values: [6] });
      await expect(
        headings({ filter, levels: ["perfection-type"] }),
      ).resolves.toStrictEqual([
        ["exact-ratio", 1],
        ["chosen-divisors", 1],
        ["divisor-averages", 1],
        ["other", 1],
      ]);
      await expect(numbers({ filter })).resolves.toStrictEqual({
        total: 2,
        values: [6, 11],
      });
    });

    it("follows the catalog rank, and keeps other last by count", async () => {
      expect.hasAssertions();

      const ranked = await headings({ levels: ["perfection-type"] });
      const sorted = await headings({
        levels: ["perfection-type"],
        sorting: [{ field: "count", order: "ascending" }],
      });
      const reversed = await headings({
        levels: ["perfection-type"],
        sorting: [{ field: "count", order: "descending" }],
      });
      const slugs = ranked.map(([slug]) => slug);

      expect(slugs).toStrictEqual([
        "exact-ratio",
        "near-misses",
        "chosen-divisors",
        "divisor-averages",
        "other",
      ]);
      expect(sorted.at(-1)?.[0]).toBe("other");
      expect(reversed.at(-1)?.[0]).toBe("other");
      expect(sorted.slice(0, -1).map(([, count]) => count)).toStrictEqual(
        ranked
          .slice(0, -1)
          .map(([, count]) => count)
          .toSorted((a, b) => a - b),
      );
    });

    it("keeps other last for a bucket set under a count sort", async () => {
      expect.hasAssertions();

      const found = await headings({
        levels: ["aliquot-length-by-10"],
        sorting: [{ field: "count", order: "ascending" }],
      });

      expect(found.at(-1)?.[0]).toBe("other");
    });

    it.each(["ascending", "descending"] as const)(
      "pages headings of equal %s counts without repeating or skipping one",
      async (order) => {
        expect.hasAssertions();

        const request = {
          filter: between("divisor-sum", "12", "12"),
          levels: ["perfection-type"],
          sorting: [{ field: "count", order }],
        };
        const paged: LevelRow[] = [];
        for (let offset = 0; offset < 4; offset += 1) {
          paged.push(
            ...(await level({ ...request, page: { limit: 1, offset } })),
          );
        }

        expect(paged).toStrictEqual(
          ["exact-ratio", "chosen-divisors", "divisor-averages", "other"].map(
            (slug) => ({
              count: 1,
              slug,
              total: 4,
            }),
          ),
        );
      },
    );

    it.each([
      ["perfection-type", "exact-ratio"],
      ["aliquot-length-by-10", "0"],
    ])(
      "keeps a chosen other of %s, alone or beside %s",
      async (slug, beside) => {
        expect.hasAssertions();

        const counts = new Map(await headings({ levels: [slug] }));
        const other: [string, number] = ["other", counts.get("other") ?? 0];
        const alone = { chosenHeadings: [`${slug}/other`], levels: [slug] };
        const both = {
          chosenHeadings: [`${slug}/other`, `${slug}/${beside}`],
          levels: [slug],
        };
        const past = { limit: 10, offset: 10 };

        expect(other[1]).toBeGreaterThan(0);
        await expect(headings(alone)).resolves.toStrictEqual([other]);
        await expect(headings(both)).resolves.toStrictEqual([
          [beside, counts.get(beside)],
          other,
        ]);
        await expect(level({ ...alone, page: past })).resolves.toStrictEqual([
          { count: null, slug: null, total: 1 },
        ]);
        await expect(level({ ...both, page: past })).resolves.toStrictEqual([
          { count: null, slug: null, total: 2 },
        ]);
      },
    );

    it("keeps only the chosen headings of the level reached", async () => {
      expect.hasAssertions();

      const request = {
        chosenHeadings: [
          "primality/composite",
          "primality/unit",
          "aliquot-sum-by-magnitude/below-1",
          "aliquot-sum-by-magnitude/11",
          "abundancy-by-0-5/1-5",
          "abundance/perfect",
          "near-miss-type/quasi-perfect",
        ],
      };
      const slugsOf = async (slug: string): Promise<string[]> => {
        const found = await headings({ ...request, levels: [slug] });

        return found.map(([heading]) => heading);
      };

      await expect(slugsOf("primality")).resolves.toStrictEqual([
        "unit",
        "composite",
      ]);
      await expect(slugsOf("aliquot-sum-by-magnitude")).resolves.toStrictEqual([
        "below-1",
        "11",
      ]);
      await expect(slugsOf("abundancy-by-0-5")).resolves.toStrictEqual(["1-5"]);
      // A disabled tag is never a heading.
      await expect(slugsOf("near-miss-type")).resolves.toStrictEqual([]);
      await expect(slugsOf("friendliness")).resolves.toHaveLength(3);
    });

    it("keeps a chosen other bucket, and a heading chosen twice once", async () => {
      expect.hasAssertions();

      const chosen = async (...chosenHeadings: string[]): Promise<LevelRow[]> =>
        level({
          chosenHeadings,
          levels: ["aliquot-length-by-10"],
          metrics: ["mean-divisor-sum", "mean-aliquot-sum"],
        });
      const once = await chosen(
        "aliquot-length-by-10/other",
        "aliquot-length-by-10/0",
      );

      expect(once.map(({ slug }) => slug)).toStrictEqual(["0", "other"]);
      // Counts and means, which a doubled join would change.
      await expect(
        chosen(
          "aliquot-length-by-10/other",
          "aliquot-length-by-10/0",
          "aliquot-length-by-10/0",
        ),
      ).resolves.toStrictEqual(once);
    });

    it("groups only the level the path has reached", async () => {
      expect.hasAssertions();

      const levels = ["primality", "abundance"];

      await expect(
        headings({ levels, path: ["primality/prime"] }),
      ).resolves.toStrictEqual([["deficient", 62]]);
      await expect(
        level({ levels, path: ["primality/prime", "abundance/deficient"] }),
      ).resolves.toStrictEqual([{ count: null, slug: null, total: 0 }]);
      await expect(level({})).resolves.toStrictEqual([
        { count: null, slug: null, total: 0 },
      ]);
    });

    it("leaves out headings with no numbers", async () => {
      expect.hasAssertions();

      await expect(
        level({
          filter: between("divisor-count", "99999", ""),
          levels: ["primality"],
        }),
      ).resolves.toStrictEqual([{ count: null, slug: null, total: 0 }]);
    });

    it.each<[string, Partial<NumbersQueryRequest>]>([
      ["a branch", { levels: ["primality"] }],
      ["a bucket set", { levels: ["divisor-count-by-10"] }],
      [
        "chosen headings, which do not narrow it",
        {
          chosenHeadings: ["divisor-count-by-10/0"],
          levels: ["divisor-count-by-10"],
        },
      ],
      [
        "an opened path under a filter",
        {
          filter: between("divisor-sum", "0", "300"),
          levels: ["primality", "abundance"],
          path: ["primality/composite"],
        },
      ],
      [
        "a level with no heading to group",
        {
          chosenHeadings: ["near-miss-type/quasi-perfect"],
          levels: ["near-miss-type"],
        },
      ],
      [
        "a page past the end",
        { levels: ["primality"], page: { limit: 10, offset: 90 } },
      ],
    ])(
      "counts the path's numbers beside the headings of %s",
      async (_what, request) => {
        expect.hasAssertions();

        const [row] = await levelWithItems(request);
        const { filter, path } = request;
        const listed = await numbers({
          ...(filter === undefined ? {} : { filter }),
          ...(path === undefined ? {} : { levels: request.levels, path }),
        });

        expect(row?.items).toBe(listed.total);
        expect(listed.total).toBeGreaterThan(0);
      },
    );

    it("keeps the total on a page past the end", async () => {
      expect.hasAssertions();

      await expect(
        level({ levels: ["primality"], page: { limit: 10, offset: 10 } }),
      ).resolves.toStrictEqual([{ count: null, slug: null, total: 3 }]);
    });
  });

  describe("buckets", () => {
    it("starts abundancy tenths exactly", async () => {
      expect.hasAssertions();

      const expected = countsBy((value) => {
        const tenths = Math.floor((sigma(value) * 10) / value);

        // A fraction is spelled with a dash, so a path can hold it.
        return (tenths / 10).toFixed(1).replace(".", "-");
      }).toSorted(
        ([a], [b]) => Number(a.replace("-", ".")) - Number(b.replace("-", ".")),
      );

      await expect(
        headings({ levels: ["abundancy-by-0-1"] }),
      ).resolves.toStrictEqual(expected);
    });

    it("starts powers of ten after each bound, over one below 1", async () => {
      expect.hasAssertions();

      const expected = countsBy((value) => {
        const sum = sigma(value) - value;
        if (sum < 1) return "below-1";
        if (sum < 11) return "1";

        return sum < 101 ? "11" : "101";
      });

      await expect(
        headings({ levels: ["aliquot-sum-by-magnitude"] }),
      ).resolves.toStrictEqual(
        ["below-1", "1", "11", "101"].map((slug) => [
          slug,
          new Map(expected).get(slug),
        ]),
      );
    });

    it("steps counts by their width", async () => {
      expect.hasAssertions();

      const expected = countsBy((value) =>
        String(Math.floor(divisorsOf(value).length / 10) * 10),
      ).toSorted(([a], [b]) => Number(a) - Number(b));

      await expect(
        headings({ levels: ["divisor-count-by-10"] }),
      ).resolves.toStrictEqual(expected);
    });
  });

  describe("metrics", () => {
    it("measures each heading over its own numbers", async () => {
      expect.hasAssertions();

      const rows = await level({
        levels: ["primality"],
        metrics: ["mean-divisor-sum", "mean-aliquot-sum", "mean-divisor-sum"],
      });
      const primes = ALL.filter((value) => divisorsOf(value).length === 2);
      const total = primes.reduce((sum, value) => sum + value + 1, 0);

      expect(rows[1]).toStrictEqual({
        count: primes.length,
        "mean-aliquot-sum": 1,
        "mean-divisor-sum": total / primes.length,
        slug: "prime",
        total: 3,
      });
    });

    it("keeps the metric columns where there is no heading", async () => {
      expect.hasAssertions();

      await expect(
        level({ metrics: ["mean-aliquot-sum"] }),
      ).resolves.toStrictEqual([
        { count: null, "mean-aliquot-sum": null, slug: null, total: 0 },
      ]);
    });
  });

  describe("numbers", () => {
    it("orders by the number without a sort", async () => {
      expect.hasAssertions();

      await expect(
        numbers({ page: { limit: 3, offset: 3 } }),
      ).resolves.toStrictEqual({
        total: INGESTED_MAXIMUM,
        values: [4, 5, 6],
      });
      await expect(
        numbers({
          page: { limit: 2, offset: 0 },
          sorting: [{ field: "value", order: "descending" }],
        }),
      ).resolves.toStrictEqual({
        total: INGESTED_MAXIMUM,
        values: [300, 299],
      });
    });

    // What each sort orders a row of the source view by, written plainly.
    const sortKeys: [string, string][] = [
      ["value", `n."value"`],
      ...FIELDS.map(({ column, slug }): [string, string] => [
        slug,
        `n."${column}"`,
      ]),
      [
        "magnitude",
        "case when n.magnitude_1_10 then 0 when n.magnitude_11_100 then 1 when n.magnitude_101_1000 then 2 end",
      ],
      [
        "abundance",
        "case when n.deficient then 0 when n.perfect then 1 when n.abundant then 2 end",
      ],
      [
        "quasi-abundance",
        "case when n.quasi_deficient then 0 when n.quasi_perfect then 1 when n.quasi_abundant then 2 end",
      ],
    ];
    const filters: [string, FilterTreeNode | undefined, string][] = [
      ["every number", undefined, "true"],
      ["the composites", is("primality", "composite"), "n.composite"],
      ["one number", between("divisor-sum", "1", "2"), "n.divisor_sum <= 2"],
      ["no number", between("divisor-sum", "0", "0"), "false"],
    ];
    const pages = [
      [7, 0],
      [13, 29],
      [50, 137],
      [25, 280],
      [100, 299],
      [10, 400],
    ] as const;

    it.each(sortKeys)(
      "pages by %s as a plain order by, limit and offset does",
      async (field, key) => {
        expect.hasAssertions();

        for (const order of ["ascending", "descending"] as const) {
          const direction = order === "ascending" ? "asc" : "desc";
          for (const [name, filter, condition] of filters) {
            for (const [limit, offset] of pages) {
              const expected = await database.dataSource.query<
                { value: string }[]
              >(
                `select n.value from enumerrans_analytical.numbers_source as n where ${condition} order by ${key} ${direction} nulls last, n.value limit ${String(limit)} offset ${String(offset)}`,
              );
              const page = await numbers({
                ...(filter === undefined ? {} : { filter }),
                page: { limit, offset },
                sorting: [{ field, order }],
              });

              expect(page.values, `${name}, ${order}, ${offset}`).toStrictEqual(
                expected.map(({ value }) => Number(value)),
              );
            }
          }
        }
      },
    );

    it("keeps the total on a page past the end", async () => {
      expect.hasAssertions();

      await expect(
        numbers({ page: { limit: 10, offset: 400 } }),
      ).resolves.toStrictEqual({
        total: INGESTED_MAXIMUM,
        values: [],
      });
    });

    it("breaks ties by the number, so pages neither repeat nor skip", async () => {
      expect.hasAssertions();

      const paged: number[] = [];
      for (let offset = 0; offset < INGESTED_MAXIMUM; offset += 70) {
        const page = await numbers({
          page: { limit: 70, offset },
          sorting: [{ field: "divisor-count", order: "descending" }],
        });
        paged.push(...page.values);
      }

      expect(paged).toStrictEqual(
        ALL.toSorted(
          (a, b) => divisorsOf(b).length - divisorsOf(a).length || a - b,
        ),
      );
    });

    it("sorts numbers without a value last, either way", async () => {
      expect.hasAssertions();

      const unresolved = await numbers({
        filter: { not: between("aliquot-length", "0", "") },
      });

      for (const order of ["ascending", "descending"] as const) {
        const { values } = await numbers({
          sorting: [{ field: "aliquot-length", order }],
        });

        expect(values.slice(-unresolved.values.length)).toStrictEqual(
          unresolved.values,
        );
      }
    });

    it("sorts by the order of a sortable branch's children", async () => {
      expect.hasAssertions();

      const { values } = await numbers({
        sorting: [{ field: "abundance", order: "ascending" }],
      });
      const rankOf = (value: number): number =>
        Math.sign(sigma(value) - 2 * value);

      expect(values).toStrictEqual(
        ALL.toSorted((a, b) => rankOf(a) - rankOf(b) || a - b),
      );
    });
  });

  describe("refusals", () => {
    const page = EVERYTHING;

    it.each([
      [{ levels: ["composite"] }, "composite cannot be grouped by."],
      [
        { sorting: [{ field: "primality", order: "ascending" as const }] },
        "primality cannot be sorted by.",
      ],
      [{ metrics: ["composite"] }, "composite is not a metric."],
      [{ levels: ["divisor-count"] }, "divisor-count cannot be grouped by."],
      [
        {
          sorting: [
            { field: "count", order: "ascending" as const },
            { field: "count", order: "descending" as const },
          ],
        },
        "A sorting takes at most one count level and one field level.",
      ],
      [
        {
          sorting: [
            { field: "value", order: "ascending" as const },
            { field: "divisor-sum", order: "ascending" as const },
          ],
        },
        "A sorting takes at most one count level and one field level.",
      ],
    ])("refuses %j as a bad input", async (request, message) => {
      expect.hasAssertions();

      const error = new RangeError(message);

      await expect(service.compileLevel({ page, ...request })).rejects.toThrow(
        error,
      );
      await expect(
        service.compileNumbers({ page, ...request }),
      ).rejects.toThrow(error);
    });

    it.each([
      { levels: ["primality", "nothing"] },
      { chosenHeadings: ["primality/nothing"], levels: ["primality"] },
      { path: ["primality/nothing"] },
      { metrics: ["nothing"] },
      { sorting: [{ field: "nothing", order: "ascending" as const }] },
    ])("finds nothing named in %j", async (request) => {
      expect.hasAssertions();

      await expect(service.compileLevel({ page, ...request })).rejects.toThrow(
        GraphQLError,
      );
    });
  });
});
