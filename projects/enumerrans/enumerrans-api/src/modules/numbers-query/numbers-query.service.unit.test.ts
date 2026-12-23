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

  it("orders only the buckets a page of numbers falls in", () => {
    const { sql } = service.compileNumbers({ page });

    expect(sql.match(/"\w+" as \(/g)).toStrictEqual([
      `"filtering" as (`,
      `"sorting" as (`,
      `"histogram" as (`,
      `"positions" as (`,
      `"span" as (`,
      `"pagination" as (`,
    ]);
    expect(sql).not.toContain("offset");
    expect(sql).not.toContain("union");
  });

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
