import { beforeAll, describe, expect, it } from "vitest";

import { BucketsService } from "@codebase/enumerrans-core";
import { ConditionOperator, QueryRootsService } from "@codebase/interface";
import {
  QuerySqlFilterService,
  QuerySqlLevelService,
  QuerySqlPageService,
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
  QuerySqlFilterService,
  QuerySqlLevelService,
  QuerySqlPageService,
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

  it("compiles a level as one statement with a CTE for each input", async () => {
    expect.hasAssertions();

    const statement = await service.compileLevel({
      levels: ["primality"],
      metrics: ["mean-aliquot-sum"],
      page,
      sorting: [{ field: "count", order: "descending" }],
    });

    expect(clausesOf(statement)).toStrictEqual([
      "grouping",
      "headed",
      "metrics",
      "pagination",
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
    const { sql } = await service.compileLevel({ levels: ["primality"], page });

    expect(sql).not.toContain(`"metrics"`);
  });

  it("joins a branch's children and other once, to rows summed by tag", async () => {
    expect.hasAssertions();

    const { sql } = await service.compileLevel({
      levels: ["primality"],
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

    const { sql } = await service.compileLevel({
      levels: ["divisor-count-by-10"],
      metrics: ["mean-aliquot-sum"],
      page,
    });

    expect(sql).not.toContain("divisor_sum");
    expect(sql).toContain(`sum(n."aliquot_sum")`);
  });

  it.each([
    ["lists only direct children", [], ["deficient", "perfect", "abundant"]],
    [
      "ranks chosen headings of any depth in catalog order",
      ["abundance/abundant", "abundance/deficient"],
      ["deficient", "abundant"],
    ],
  ])("%s", async (_, chosenHeadings, slugs) => {
    expect.hasAssertions();

    const { parameters } = await service.compileLevel({
      chosenHeadings,
      levels: ["abundance"],
      page,
    });

    expect(
      parameters.filter((value) => typeof value === "string"),
    ).toStrictEqual(chosenHeadings.length === 0 ? [...slugs, "other"] : slugs);
  });

  it("binds the chosen bucket slugs of its own level alone", async () => {
    expect.hasAssertions();

    const { parameters } = await service.compileLevel({
      chosenHeadings: ["abundancy-by-0-5/1-5", "primality/prime"],
      levels: ["abundancy-by-0-5"],
      page,
    });

    expect(parameters).toStrictEqual(["1-5", 10, 20]);
  });

  it("counts the path's numbers for a level with no heading to group", async () => {
    expect.hasAssertions();

    const { parameters, sql } = await service.compileLevel({
      chosenHeadings: ["near-miss-type/quasi-perfect"],
      filter: {
        condition: {
          field: "divisor-count",
          operator: ConditionOperator.BETWEEN,
          values: ["2", ""],
        },
      },
      levels: ["near-miss-type"],
      page,
    });

    expect(sql).toContain(`from "filtering") as "items"`);
    expect(parameters).toStrictEqual([2]);
  });

  it("orders only the buckets a page of numbers falls in", async () => {
    expect.hasAssertions();

    const statement = await service.compileNumbers({ page });

    expect(clausesOf(statement)).toStrictEqual([
      "sorting",
      "bucketed",
      "histogram",
      "pagination",
    ]);
    expect(statement.sql).not.toContain("offset");
    expect(statement.sql).not.toContain("union");
  });

  it.each([
    [
      "a level",
      async () => service.compileLevel({ levels: ["primality"], page }),
      [`p."rank" is null`, `p."rank"`, `p."slug"`],
    ],
    [
      "a level sorted by count",
      async () =>
        service.compileLevel({
          levels: ["primality"],
          page,
          sorting: [{ field: "count", order: "descending" }],
        }),
      [`p."rank" is null`, `p."count" desc`, `p."rank"`, `p."slug"`],
    ],
    [
      "a level past the last",
      async () => service.compileLevel({ page }),
      [`"total"`],
    ],
    [
      "a page of numbers",
      async () => service.compileNumbers({ page }),
      [`p."position"`, `p."id"`],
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
      `"sorting" as (select n."value" as "id", n."aliquot_sum" as "key_1" from enumerrans_analytical.numbers as n where`,
    );
    expect(parameters).toStrictEqual([2, 20, 10]);
  });

  describe("chosenSlugsOf", () => {
    it.each<[string, string, string[], string[] | undefined]>([
      ["none of its own", "primality", ["abundance/weird"], []],
      [
        "values in the attribute's order, other last",
        "abundance",
        ["abundance/other", "abundance/abundant", "abundance/deficient"],
        ["deficient", "abundant", "other"],
      ],
      [
        "buckets in their order",
        "divisor-count-by-10",
        [
          "divisor-count-by-10/other",
          "divisor-count-by-10/20",
          "divisor-count-by-10/10",
        ],
        ["10", "20", "other"],
      ],
      [
        "only a disabled value",
        "near-miss-type",
        ["near-miss-type/quasi-perfect"],
        undefined,
      ],
    ])("lists %s", (_what, level, chosen, slugs) => {
      expect(service.chosenSlugsOf(level, chosen)).toStrictEqual(slugs);
    });
  });

  describe("headingOf", () => {
    it("parts a heading into its level and slug", () => {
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
