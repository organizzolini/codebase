import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  ATTRIBUTES,
  BucketsService,
  CARRIED_BRANCHES,
} from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  queryInputSchema,
  QueryPathsService,
  QueryRootsService,
} from "@codebase/interface";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  INGESTED_MAXIMUM,
  startNumbersDatabase,
} from "../../../../../testing/enumerrans-application";
import { RequestsService } from "../../../requests/requests.service";
import { NumbersQueryService } from "../../numbers-query.service";
import { NumbersCheckService } from "../numbers-check/numbers-check.service";
import { NumbersPagingService } from "../numbers-paging/numbers-paging.service";

import { FractionService } from "./modules/fraction/fraction.service";
import { NumbersMapModule } from "./numbers-map.module";
import { NumbersMapService } from "./numbers-map.service";

import type { FilterTreeNode } from "../../../requests/requests.types";
import type { NumbersRelation } from "../../numbers-query.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const schema = queryInputSchema();

/** Every ingested number. */
const ALL = Array.from({ length: INGESTED_MAXIMUM }, (_, index) => index + 1);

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

/** The divisors of n, by trial division. */
function divisorsOf(value: number): number[] {
  return ALL.filter((candidate) => value % candidate === 0);
}

/** An IS leaf. */
function is(field: string, ...values: string[]): FilterTreeNode {
  return { condition: { field, operator: ConditionOperator.IS, values } };
}

/** Whether sigma(n) / n is at least `numerator / denominator`, in integers. */
function isAtLeast(
  value: number,
  numerator: number,
  denominator: number,
): boolean {
  return sigma(value) * denominator >= numerator * value;
}

/** Whether n is prime. */
function isPrime(value: number): boolean {
  return divisorsOf(value).length === 2;
}

/** Whether the interface accepts a filter tree. */
function parses(root: FilterTreeNode): boolean {
  return schema.safeParse({
    filtering: { root },
    pagination: { page: 1, size: 1 },
  }).success;
}

/** sigma(n). */
function sigma(value: number): number {
  return divisorsOf(value).reduce((sum, divisor) => sum + divisor, 0);
}

describe(NumbersMapService, { timeout: 120_000 }, () => {
  let querySqlFilteringService: QuerySqlFilteringService;
  let analyticalIngestService: AnalyticalIngestService;

  let numbersQueryService: NumbersQueryService;

  let database: DatabaseTestingModule;
  let service: NumbersMapService;

  beforeAll(async () => {
    ({ instance: querySqlFilteringService } = await buildTestingModule(
      QuerySqlFilteringService,
      { providers: [QuerySqlEntityService] },
    ));
    ({ instance: analyticalIngestService } = await buildTestingModule(
      AnalyticalIngestService,
    ));

    ({ instance: numbersQueryService } = await buildTestingModule(
      NumbersQueryService,
      {
        providers: [
          NumbersCheckService,
          NumbersMapService,
          NumbersPagingService,
          RequestsService,
          BucketsService,
          FractionService,
          QuerySqlEntityService,
          QuerySqlFilteringService,
          QuerySqlGroupingService,
          QuerySqlPaginationService,
          QuerySqlPropertiesService,
          QuerySqlSelectingService,
          QuerySqlSortingService,
          QueryPathsService,
          QueryRootsService,
        ],
      },
    ));

    database = await startNumbersDatabase([NumbersMapModule]);
    service = database.module.get(NumbersMapService, { strict: false });
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  /**
   * The numbers a filter keeps, which Postgres's view and DuckLake's table of
   * it must agree on.
   */
  async function keep(
    root: FilterTreeNode | undefined,
    path: readonly string[] = [],
  ): Promise<number[]> {
    const select = async (
      relation: NumbersRelation,
    ): Promise<{ parameters: readonly unknown[]; sql: string }> => {
      const binder = new QuerySqlBinder();
      const map = service.mapOf(relation);
      const conditions = await Promise.all([
        querySqlFilteringService.compileFilter(root, map, binder),
        ...path.map(async (heading) =>
          querySqlFilteringService.compileHeading(
            numbersQueryService.headingOf(heading),
            map,
            binder,
          ),
        ),
      ]);

      return {
        parameters: binder.parameters,
        sql: `select n."value" from ${map.items.from} where ${conditions.join(" and ")}`,
      };
    };
    const transactionalQuery = await select(
      "enumerrans_analytical.numbers_source",
    );
    const analyticalQuery = await select("enumerrans_analytical.numbers");
    const transactional = await database.dataSource.query<{ value: string }[]>(
      `${transactionalQuery.sql} order by 1`,
      [...transactionalQuery.parameters],
    );
    const analytical = await analyticalIngestService.query<{ value: string }>(
      database.dataSource,
      { sort: [`n."value"`], sql: analyticalQuery.sql },
      analyticalQuery.parameters,
    );

    expect(analytical).toStrictEqual(transactional);

    return analytical.map(({ value }) => Number(value));
  }

  it("keeps every number without a filter", async () => {
    expect.hasAssertions();

    await expect(keep(undefined)).resolves.toStrictEqual(ALL);
  });

  it("names as carried exactly the branches numbers link to", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ slug: string }[]>(
      "select distinct t.slug from tags t join tag_edges e on e.source_node = t.id join number_tags n on n.tag_id = t.id order by 1",
    );

    expect(rows.map(({ slug }) => slug)).toStrictEqual(
      [...CARRIED_BRANCHES].toSorted(),
    );
  });

  describe("attributes", () => {
    it.each(["exact-ratio-type", "loop-type", "abundance"])(
      "finds a value under its attribute %s",
      async (attribute) => {
        expect.hasAssertions();

        await expect(keep(is(attribute, "perfect"))).resolves.toStrictEqual([
          6, 28,
        ]);
      },
    );

    it("keeps a value of an attribute under a root that is not picked", async () => {
      expect.hasAssertions();

      await expect(keep(is("primality", "prime"))).resolves.toStrictEqual(
        ALL.filter((value) => isPrime(value)),
      );
      await expect(
        keep(is("magnitude", "magnitude-1-10")),
      ).resolves.toStrictEqual(ALL.slice(0, 10));
      await expect(keep(undefined, ["abundant-type/weird"])).resolves.toContain(
        70,
      );
    });

    it("finds what implies a wider value", async () => {
      expect.hasAssertions();

      const expected = ALL.filter((value) => {
        const total = sigma(value);
        const isMulti = total % value === 0 && total / value >= 2;
        const doubled = (2 * total) / value;

        return (
          isMulti ||
          (Number.isInteger(doubled) && doubled >= 3 && doubled % 2 === 1)
        );
      });

      await expect(
        keep(is("perfection-type", "exact-ratio")),
      ).resolves.toStrictEqual(expected);
      await expect(
        keep(is("ratio-type", "multi-perfect", "hemi-perfect")),
      ).resolves.toStrictEqual(expected);
      for (const [narrow, wide] of [
        [is("prime-type", "mersenne-prime"), is("primality", "prime")],
        [
          is("abundant-type", "primitive-abundant"),
          is("abundance", "abundant"),
        ],
        [is("loop-type", "amicable"), is("aliquot-fate", "in-a-loop")],
      ] as const) {
        await expect(keep(wide)).resolves.toStrictEqual(
          expect.arrayContaining(await keep(narrow)),
        );
      }
    });

    it("keeps any of the values picked", async () => {
      expect.hasAssertions();

      await expect(
        keep(is("exact-ratio-type", "perfect", "tri-perfect")),
      ).resolves.toStrictEqual([6, 28, 120]);
    });

    it.each([
      ["exact-ratio-type", ["perfect", "tri-perfect"]],
      ["chosen-divisor-type", ["semi-perfect", "unitary-perfect"]],
      ["loop-type", ["amicable"]],
    ])("keeps all of the values of %s", async (attribute, values) => {
      expect.hasAssertions();

      const held = await Promise.all(
        values.map(async (value) => keep(is(attribute, value))),
      );
      const all: FilterTreeNode = {
        condition: {
          field: attribute,
          operator: ConditionOperator.ALL_OF,
          values,
        },
      };

      await expect(keep(all)).resolves.toStrictEqual(
        ALL.filter((value) => held.every((kept) => kept.includes(value))),
      );
    });

    it.each([
      ["loop-type", [] as string[]],
      ["loop-type", ["perfect"]],
      ["abundant-type", ["weird"]],
    ])("keeps any value of %s but %j", async (attribute, exceptions) => {
      expect.hasAssertions();

      const listed = ATTRIBUTES.flatMap((candidate) =>
        candidate.slug === attribute && "values" in candidate
          ? candidate.values
          : [],
      );
      const holding = await keep(is(attribute, ...listed));
      const excepted =
        exceptions.length === 0 ? [] : await keep(is(attribute, ...exceptions));
      const found = await keep({
        condition: {
          field: attribute,
          operator: ConditionOperator.ANY,
          values: exceptions,
        },
      });

      expect(found.length).toBeGreaterThan(0);
      expect(found).toStrictEqual(
        holding.filter((value) => !excepted.includes(value)),
      );
    });

    it.each(["prime-type", "perfection-type", "divisor-rich"])(
      "keeps as other the numbers holding no value of %s",
      async (attribute) => {
        expect.hasAssertions();

        await expect(keep(is(attribute, "other"))).resolves.toStrictEqual(
          await keep({
            not: {
              condition: {
                field: attribute,
                operator: ConditionOperator.ANY,
                values: [],
              },
            },
          }),
        );
      },
    );

    it("keeps none for a disabled value", async () => {
      expect.hasAssertions();

      await expect(
        keep(is("near-miss-type", "quasi-perfect")),
      ).resolves.toStrictEqual([]);
    });
  });

  describe("number operators", () => {
    /** Each number's value of a field, as a ratio; undefined where it has none. */
    async function valuesOf(
      field: string,
    ): Promise<(value: number) => [bigint, bigint] | undefined> {
      const columns =
        field === "abundancy"
          ? "abundancy_numerator as top, abundancy_denominator as bottom"
          : "aliquot_length as top, 1 as bottom";
      const rows = await database.dataSource.query<
        { bottom: string; top: null | string; value: string }[]
      >(`select value, ${columns} from enumerrans_analytical.numbers_source`);
      const byNumber = new Map(
        rows.map(({ bottom, top, value }) => [
          Number(value),
          top === null
            ? undefined
            : ([BigInt(top), BigInt(bottom)] as [bigint, bigint]),
        ]),
      );

      return (value) => byNumber.get(value);
    }

    /** The sign of a ratio less a decimal of at most one place. */
    function compare([top, bottom]: [bigint, bigint], text: string): number {
      const difference =
        top * 10n - BigInt(Math.round(Number(text) * 10)) * bottom;

      return Number(difference > 0n) - Number(difference < 0n);
    }

    const { ANY, AT_LEAST, AT_MOST, BETWEEN, GREATER_THAN, IS, LESS_THAN } =
      ConditionOperator;
    const operators: [
      ConditionOperator,
      string[],
      (sign: (text: string) => number) => boolean,
    ][] = [
      [IS, ["2", "3"], (sign) => sign("2") === 0 || sign("3") === 0],
      [ANY, ["2", "3"], (sign) => sign("2") !== 0 && sign("3") !== 0],
      [ANY, [], () => true],
      [BETWEEN, ["2", "3"], (sign) => sign("2") >= 0 && sign("3") <= 0],
      [AT_LEAST, ["2"], (sign) => sign("2") >= 0],
      [GREATER_THAN, ["2"], (sign) => sign("2") > 0],
      [AT_MOST, ["2"], (sign) => sign("2") <= 0],
      [LESS_THAN, ["2"], (sign) => sign("2") < 0],
    ];

    it.each(["aliquot-length", "abundancy"])(
      "compares %s by every operator, alone and under not",
      async (field) => {
        expect.hasAssertions();

        const valueOf = await valuesOf(field);

        for (const [operator, values, matches] of operators) {
          const expected = ALL.filter((value) => {
            const held = valueOf(value);

            return held !== undefined && matches((text) => compare(held, text));
          });
          const root = { condition: { field, operator, values } };

          await expect(keep(root)).resolves.toStrictEqual(expected);
          await expect(keep({ not: root })).resolves.toStrictEqual(
            ALL.filter((value) => !expected.includes(value)),
          );
        }
        expect(ALL.some((value) => valueOf(value) === undefined)).toBe(
          field === "aliquot-length",
        );
      },
    );
  });

  describe("trees", () => {
    it("combines and, or and not", async () => {
      expect.hasAssertions();

      const found = await keep({
        and: [
          {
            or: [
              is("abundant-type", "weird"),
              is("prime-type", "mersenne-prime"),
            ],
          },
          { not: between("divisor-count", "", "3") },
        ],
      });

      // 70 is the one weird number; the primes have two divisors.
      expect(found).toStrictEqual([70]);
    });

    it("takes the largest tree the interface allows", async () => {
      expect.hasAssertions();

      let chain = between("abundancy", "2.5", "");
      for (let depth = 0; depth < 6; depth += 1) {
        chain = { not: chain };
      }
      // The root, the chain's 7 nodes, 122 leaves of 2 and 1 of 4: 256 nodes.
      const root = {
        or: [
          chain,
          ...Array.from({ length: 122 }, () =>
            is("prime-type", "mersenne-prime"),
          ),
          is("exact-ratio-type", "perfect", "tri-perfect", "quad-perfect"),
        ],
      };

      expect(FILTER_MAXIMUM_NODES).toBe(256);
      expect(parses(root)).toBe(true);
      expect(parses({ or: [...root.or, between("abundancy", "1", "")] })).toBe(
        false,
      );
      expect(parses({ not: root })).toBe(false);
      await expect(keep(root)).resolves.toStrictEqual(
        ALL.filter(
          (value) =>
            isAtLeast(value, 5, 2) ||
            [3, 6, 7, 28, 31, 120, 127].includes(value),
        ),
      );
    });

    it("keeps what both the path and the filter keep", async () => {
      expect.hasAssertions();

      await expect(
        keep(between("divisor-sum", "", "40"), [
          "primality/prime",
          "abundance/deficient",
          "aliquot-sum-by-magnitude/1",
        ]),
      ).resolves.toStrictEqual(
        ALL.filter((value) => isPrime(value) && value + 1 < 40),
      );
      await expect(keep(undefined, ["primality/other"])).resolves.toStrictEqual(
        [],
      );
    });
  });

  describe("ranges", () => {
    it("includes both ends, either side open", async () => {
      expect.hasAssertions();

      await expect(
        keep(between("divisor-count", "2", "6")),
      ).resolves.toStrictEqual(
        ALL.filter((value) => {
          const count = divisorsOf(value).length;

          return count >= 2 && count <= 6;
        }),
      );
      await expect(
        keep(between("divisor-sum", "", "4")),
      ).resolves.toStrictEqual([1, 2, 3]);
      await expect(
        keep(between("divisor-count", "16", "")),
      ).resolves.toStrictEqual(
        ALL.filter((value) => divisorsOf(value).length >= 16),
      );
    });

    it("takes bounds between and beyond the stored values", async () => {
      expect.hasAssertions();

      await expect(
        keep(between("divisor-count", "2.5", "3.0000000000000000001")),
      ).resolves.toStrictEqual(
        ALL.filter((value) => divisorsOf(value).length === 3),
      );
      await expect(
        keep(between("divisor-count", "-1e+21", "1e+21")),
      ).resolves.toStrictEqual(ALL);
      await expect(
        keep(between("divisor-count", "99999", "")),
      ).resolves.toStrictEqual([]);
      await expect(
        keep(between("abundancy", "-1e+21", "1e+21")),
      ).resolves.toStrictEqual(ALL);
    });

    it("compares abundancy exactly", async () => {
      expect.hasAssertions();

      // sigma(3) / 3 = 4/3, which no double holds.
      await expect(
        keep(
          between(
            "abundancy",
            "1.33333333333333333333333333",
            "1.33333333333333333333333334",
          ),
        ),
      ).resolves.toStrictEqual([3]);
      await expect(
        keep(between("abundancy", "1e-999999999", "1.5")),
      ).resolves.toStrictEqual(
        ALL.filter((value) => sigma(value) * 2 <= 3 * value),
      );
    });

    it("includes an abundancy end exactly", async () => {
      expect.hasAssertions();

      // The perfect numbers are the only ones at 2.
      await expect(keep(between("abundancy", "2", "2"))).resolves.toStrictEqual(
        [6, 28],
      );
      // Just below 4/3, which leaves 3 out.
      await expect(
        keep(between("abundancy", "", "1.33333333333333333333333333")),
      ).resolves.toStrictEqual(ALL.filter((value) => !isAtLeast(value, 4, 3)));
    });

    it("keeps the numbers without a value under not", async () => {
      expect.hasAssertions();

      const unresolved = await keep({
        not: between("aliquot-length", "0", ""),
      });

      expect(unresolved).toContain(276);
      await expect(
        keep(is("aliquot-length-by-10", "other")),
      ).resolves.toStrictEqual(unresolved);
    });
  });

  describe("buckets", () => {
    it.each([
      ["abundancy-by-0-1", "1-3", 13, 14, 10],
      ["abundancy-by-0-5", "2-0", 4, 5, 2],
      ["abundancy-by-1", "2", 2, 3, 1],
    ])(
      "keeps %s from %s, up to but not its end",
      async (bucket, start, low, high, denominator) => {
        expect.hasAssertions();

        await expect(keep(is(bucket, start))).resolves.toStrictEqual(
          ALL.filter(
            (value) =>
              isAtLeast(value, low, denominator) &&
              !isAtLeast(value, high, denominator),
          ),
        );
      },
    );

    it("keeps the numbers on the powers of ten, and below 1", async () => {
      expect.hasAssertions();

      await expect(
        keep(is("aliquot-sum-by-magnitude", "below-1")),
      ).resolves.toStrictEqual([1]);
      await expect(
        keep(is("aliquot-sum-by-magnitude", "below-1", "11")),
      ).resolves.toStrictEqual(
        ALL.filter((value) => {
          const sum = sigma(value) - value;

          return sum < 1 || (sum >= 11 && sum < 101);
        }),
      );
    });

    it("keeps a step of a count", async () => {
      expect.hasAssertions();

      await expect(
        keep(is("divisor-count-by-10", "10")),
      ).resolves.toStrictEqual(
        ALL.filter((value) => {
          const count = divisorsOf(value).length;

          return count >= 10 && count < 20;
        }),
      );
    });
  });
});
