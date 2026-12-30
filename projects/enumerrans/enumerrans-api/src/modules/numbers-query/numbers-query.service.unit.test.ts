import { beforeAll, describe, expect, it } from "vitest";

import { BucketsService } from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  QueryPathsService,
  QueryRootsService,
} from "@codebase/interface";
import {
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RequestsService } from "../requests/requests.service";

import { NumbersCheckService } from "./modules/numbers-check/numbers-check.service";
import { FractionService } from "./modules/numbers-map/modules/fraction/fraction.service";
import { NumbersMapService } from "./modules/numbers-map/numbers-map.service";
import { NumbersPagingService } from "./modules/numbers-paging/numbers-paging.service";
import { NumbersQueryService } from "./numbers-query.service";

import type { NumbersStatement } from "./numbers-query.types";

const PROVIDERS = [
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
];

const page = { limit: 10, offset: 20 };

/** The names of a statement's CTEs. */
function clausesOf({ sql }: NumbersStatement): string[] {
  return [...sql.matchAll(/"(\w+)" as \(/g)].map(([, name = ""]) => name);
}

describe(NumbersQueryService, () => {
  let service: NumbersQueryService;

  beforeAll(async () => {
    const built = await buildTestingModule(NumbersQueryService, {
      providers: PROVIDERS,
    });
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersQueryService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(NumbersQueryService);
  });

  it("compiles a facet as one statement with a CTE for each input", async () => {
    expect.hasAssertions();

    const statement = await service.compileFacet({
      facets: ["primality"],
      metrics: ["mean-aliquot-sum"],
      page,
      sorting: [{ field: "count", order: "descending" }],
    });

    expect(clausesOf(statement)).toStrictEqual([
      "grouping",
      "headed",
      "metrics",
    ]);
    expect(statement.sql).not.toContain("union");
    expect(statement.sql).not.toContain("primality");
    expect(statement.parameters).toStrictEqual([
      "unit",
      "prime",
      "composite",
      "other",
      10,
      20,
    ]);
  });

  it("leaves out the metrics' CTE when no metric is asked", async () => {
    const { sql } = await service.compileFacet({ facets: ["primality"], page });

    expect(sql).not.toContain(`"metrics"`);
  });

  it("joins a branch's children and other once, to rows summed by tag", async () => {
    expect.hasAssertions();

    const { sql } = await service.compileFacet({
      facets: ["primality"],
      metrics: ["mean-aliquot-sum"],
      page,
    });

    expect(sql).toContain(
      `n."unit" as "key_1", n."prime" as "key_2", n."composite" as "key_3", count(*) as "count", sum(n."aliquot_sum") as "sum-aliquot-sum"`,
    );
    expect(sql).toContain(
      `sum(g."sum-aliquot-sum")::double precision as "sum-aliquot-sum"`,
    );
    expect(sql).toContain(`sum(g."count")::integer as "count"`);
  });

  it("reads only the columns of the measures and tags asked", async () => {
    expect.hasAssertions();

    const { sql } = await service.compileFacet({
      facets: ["divisor-count-by-10"],
      metrics: ["mean-aliquot-sum"],
      page,
    });

    expect(sql).not.toContain("divisor_sum");
    expect(sql).toContain(`sum(n."aliquot_sum")`);
  });

  it("lists only direct children, then other", async () => {
    expect.hasAssertions();

    const { parameters } = await service.compileFacet({
      facets: ["abundance"],
      page,
    });

    expect(
      parameters.filter((value) => typeof value === "string"),
    ).toStrictEqual(["deficient", "perfect", "abundant", "other"]);
  });

  it("orders only the buckets a page of numbers falls in", async () => {
    expect.hasAssertions();

    const statement = await service.compileNumbers({ page });

    expect(clausesOf(statement)).toStrictEqual([
      "sorting",
      "kept",
      "bucketed",
      "histogram",
      "pagination",
    ]);
    expect(statement.sql).not.toContain("offset");
    expect(statement.sql).not.toContain("union");
  });

  it.each([
    [
      "a facet",
      async () => service.compileFacet({ facets: ["primality"], page }),
      [`p."path"`, `p."rank" is null`, `p."rank"`, `p."slug"`],
    ],
    [
      "a facet sorted by count",
      async () =>
        service.compileFacet({
          facets: ["primality"],
          page,
          sorting: [{ field: "count", order: "descending" }],
        }),
      [
        `p."path"`,
        `p."rank" is null`,
        `p."count" desc nulls last`,
        `p."rank"`,
        `p."slug"`,
      ],
    ],
    [
      "a facet past the last",
      async () => service.compileFacet({ page }),
      [`"path"`],
    ],
    [
      "a page of numbers",
      async () => service.compileNumbers({ page }),
      [`p."path"`, `p."position"`, `p."id"`],
    ],
  ])(
    "gives the statement of %s a final sort no two rows tie on",
    async (_, compile, sort) => {
      expect.hasAssertions();

      const statement = await compile();

      expect(statement.sort).toStrictEqual(sort);
      // The sort is left to `AnalyticalIngestService.query` to append.
      expect(statement.sql).not.toMatch(/order by [^()]*$/u);
    },
  );

  it("selects only the columns a page of numbers reads", async () => {
    expect.hasAssertions();

    const { parameters, sql } = await service.compileNumbers({
      filter: {
        condition: {
          field: "divisor-count",
          operator: ConditionOperator.BETWEEN,
          values: ["2", ""],
        },
      },
      page,
      sorting: [{ field: "aliquot-sum", order: "descending" }],
    });

    expect(sql).toContain(
      `"sorting" as (select 0 as "path", n."value" as "id", n."aliquot_sum" as "key_1" from enumerrans_analytical.numbers as n where`,
    );
    expect(parameters).toStrictEqual([2, 20, 10]);
  });

  describe("headingOf", () => {
    it("parts a heading into its facet and slug", () => {
      expect(service.headingOf("primality/prime")).toStrictEqual({
        field: "primality",
        value: "prime",
      });
    });
  });

  describe("totalOf", () => {
    it("reads the total every row of a statement repeats", () => {
      expect(service.totalOf([{ total: 25 }, { total: 25 }])).toBe(25);
    });

    it("counts nothing when no row answers", () => {
      expect(service.totalOf([])).toBe(0);
    });
  });
});
