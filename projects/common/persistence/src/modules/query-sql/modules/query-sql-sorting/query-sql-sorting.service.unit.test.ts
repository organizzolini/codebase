import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";

import { QuerySqlSortingService } from "./query-sql-sorting.service";

const MAP = querySqlFixtureMap("postgres");

describe(QuerySqlSortingService, () => {
  let service: QuerySqlSortingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QuerySqlSortingService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlSortingService);

    expect(instance).toBeInstanceOf(QuerySqlSortingService);
  });

  // 🧪 Tests

  describe("compileSort", () => {
    it.each([
      ["a number by itself", "rank", `n."rank"`],
      ["a text by its bytes", "name", `n."name" collate "C"`],
      ["a project's own key", "initial", `lower(substr(n."name", 1, 1))`],
      [
        "flags by the first held",
        "color",
        `case when n."is_blue" then 0 when n."is_green" then 1 when n."is_red" then 2 end`,
      ],
    ])("sorts %s", (_name, field, term) => {
      expect(service.compileSort(field, MAP, new QuerySqlBinder())).toBe(term);
    });

    it("refuses a property, which only a join reaches", () => {
      expect(() =>
        service.compileSort("name-weight", MAP, new QuerySqlBinder()),
      ).toThrow(new RangeError("name-weight cannot be sorted by."));
    });

    it("refuses an unknown field", () => {
      expect(() =>
        service.compileSort("weight", MAP, new QuerySqlBinder()),
      ).toThrow(new RangeError("Unknown field weight."));
    });
  });

  describe("compileSorting", () => {
    const ties = MAP.ties.map((term) => ({
      direction: "asc",
      field: undefined,
      term,
    }));

    it("sorts by the ties alone without a sorting", () => {
      expect(
        service.compileSorting(undefined, {
          binder: new QuerySqlBinder(),
          map: MAP,
        }),
      ).toStrictEqual(ties);
    });

    it("sorts by each facet in order, then the ties", () => {
      const terms = service.compileSorting(
        [
          { field: "rank", order: "descending" },
          { field: "name", order: "ascending" },
        ],
        { binder: new QuerySqlBinder(), map: MAP },
      );

      expect(
        terms.map(({ direction, field }) => ({ direction, field })),
      ).toStrictEqual([
        { direction: "desc", field: "rank" },
        { direction: "asc", field: "name" },
        ...ties.map(({ direction, field }) => ({ direction, field })),
      ]);
      expect(terms[1]?.term).toContain(`collate "C"`);
    });

    it("sorts by a property's term over its joined entity", () => {
      const [term] = service.compileSorting(
        [{ field: "name-weight", order: "ascending" }],
        {
          binder: new QuerySqlBinder(),
          map: MAP,
          properties: new Map([["name-weight", "e.weight"]]),
        },
      );

      expect(term).toStrictEqual({
        direction: "asc",
        field: "name-weight",
        term: "e.weight",
      });
    });

    it("refuses an unknown field", () => {
      expect(() =>
        service.compileSorting([{ field: "nothing", order: "ascending" }], {
          binder: new QuerySqlBinder(),
          map: MAP,
        }),
      ).toThrow(new RangeError("Unknown field nothing."));
    });
  });
});
