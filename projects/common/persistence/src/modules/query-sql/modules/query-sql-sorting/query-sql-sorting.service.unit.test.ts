import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";

import { QuerySqlSortingService } from "./query-sql-sorting.service";

const PROVIDERS = [QuerySqlFilteringService];

describe(QuerySqlSortingService, () => {
  let service: QuerySqlSortingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QuerySqlSortingService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlSortingService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QuerySqlSortingService);
  });

  // 🧪 Tests

  describe("compileSorting", () => {
    const map = querySqlFixtureMap("postgres");
    const ties = map.ties.map((term) => ({
      direction: "asc",
      field: undefined,
      term,
    }));

    it("sorts by the ties alone without a sorting", () => {
      expect(
        service.compileSorting(undefined, map, new QuerySqlBinder()),
      ).toStrictEqual(ties);
    });

    it("sorts by each facet in order, then the ties", () => {
      const terms = service.compileSorting(
        [
          { field: "rank", order: "descending" },
          { field: "name", order: "ascending" },
        ],
        map,
        new QuerySqlBinder(),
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

    it("refuses an unknown field", () => {
      expect(() =>
        service.compileSorting(
          [{ field: "nothing", order: "ascending" }],
          map,
          new QuerySqlBinder(),
        ),
      ).toThrow(new RangeError("Unknown field nothing."));
    });
  });
});
