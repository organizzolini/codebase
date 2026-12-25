import { beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FilteringSqlService } from "./modules/filtering-sql/filtering-sql.service";
import { GroupingSqlService } from "./modules/grouping-sql/grouping-sql.service";
import { NumberPageSqlService } from "./modules/number-page-sql/number-page-sql.service";
import { NumbersQueryService } from "./numbers-query.service";

const page = { limit: 10, offset: 20 };

describe(NumbersQueryService, () => {
  let service: NumbersQueryService;

  beforeAll(async () => {
    const built = await buildTestingModule(NumbersQueryService, {
      providers: [
        FilteringSqlService,
        GroupingSqlService,
        NumberPageSqlService,
      ],
    });
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersQueryService, {
      providers: [
        FilteringSqlService,
        GroupingSqlService,
        NumberPageSqlService,
      ],
    });

    expect(instance).toBeInstanceOf(NumbersQueryService);
  });

  it("compiles a level as one statement with a CTE for each input", () => {
    const { parameters, sql } = service.compileLevel({
      levels: ["primality"],
      metrics: ["mean-aliquot-sum"],
      page,
      sorting: [{ field: "count", order: "descending" }],
    });

    expect(sql.match(/"\w+" as \(/g)).toStrictEqual([
      `"filtering" as (`,
      `"grouping" as (`,
      `"measures" as (`,
      `"metrics" as (`,
      `"sorting" as (`,
      `"pagination" as (`,
    ]);
    expect(sql).not.toContain("union");
    expect(sql).not.toContain("primality");
    expect(parameters).toStrictEqual([10, 20]);
  });

  it("leaves out the CTEs whose input is absent", () => {
    const { sql } = service.compileLevel({ levels: ["primality"], page });

    expect(sql).not.toContain(`"metrics"`);
    expect(sql).not.toContain(`"sorting"`);
  });

  it.each([
    [
      "a branch's headings, from its summed rows",
      "primality",
      `coalesce(sum("count"), 0)::integer`,
    ],
    [
      "a bucket set's headings, from its rows",
      "divisor-count-by-10",
      "count(*)::integer",
    ],
  ])("counts the numbers of the path beside %s", (_, level, items) => {
    const { sql } = service.compileLevel({ levels: [level], page });

    expect(sql).toContain(`(select ${items} as "items" from "grouping") as k`);
  });

  it("counts the path's numbers for a level with no heading to group", () => {
    const { parameters, sql } = service.compileLevel({
      chosenHeadings: ["near-misses/quasi-perfect"],
      filter: {
        condition: {
          field: "divisor-count",
          operator: ConditionOperator.BETWEEN,
          values: ["2", ""],
        },
      },
      levels: ["near-misses"],
      page,
    });

    expect(sql).toContain(`from "filtering") as "items"`);
    expect(parameters).toStrictEqual([2]);
  });

  it("orders only the buckets a page of numbers falls in", () => {
    const { sql } = service.compileNumbers({ page });

    expect(sql.match(/"\w+" as \(/g)).toStrictEqual([
      `"filtering" as (`,
      `"sorting" as (`,
      `"histogram" as (`,
      `"pagination" as (`,
    ]);
    expect(sql).not.toContain("offset");
    expect(sql).not.toContain("union");
  });

  it.each([
    [
      "a level",
      () => service.compileLevel({ levels: ["primality"], page }),
      [`p."rank" is null`, `p."rank"`, `p."slug"`],
    ],
    [
      "a level sorted by count",
      () =>
        service.compileLevel({
          levels: ["primality"],
          page,
          sorting: [{ field: "count", order: "descending" }],
        }),
      [`p."rank" is null`, `p."key" desc`, `p."rank"`, `p."slug"`],
    ],
    [
      "a level past the last",
      () => service.compileLevel({ page }),
      [`"total"`],
    ],
    [
      "a page of numbers",
      () => service.compileNumbers({ page }),
      [`p."position"`, `p."value"`],
    ],
  ])(
    "gives the statement of %s a final sort no two rows tie on",
    (_, compile, sort) => {
      expect.hasAssertions();

      const statement = compile();

      expect(statement.sort).toStrictEqual(sort);
      // The sort is left to `queryAnalytical` to append.
      expect(statement.sql).not.toMatch(/order by [^()]*$/u);
    },
  );

  it("selects only the columns a page of numbers reads", () => {
    const { parameters, sql } = service.compileNumbers({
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
      `"filtering" as (select n."value", n."aliquot_sum" from enumerrans_analytical.numbers as n where`,
    );
    expect(parameters).toStrictEqual([2, 20, 10]);
  });
});
