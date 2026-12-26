import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlFilterService } from "../query-sql-filter/query-sql-filter.service";

import { QuerySqlLevelService } from "./query-sql-level.service";

import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";

const PROVIDERS = [QuerySqlFilterService];

// 🧩 Helpers

/** A project's attribute with no headings. */
const UNGROUPED: QuerySqlStorage = {
  filter: async () => {
    const condition = await Promise.resolve("true");

    return condition;
  },
  kind: "custom",
};

/** The fixture's map, `words` having no headings. */
function levelMap(): QuerySqlMap {
  const map = querySqlFixtureMap("postgres");

  return {
    ...map,
    read: (slug) => (slug === "words" ? UNGROUPED : map.read(slug)),
  };
}

describe(QuerySqlLevelService, () => {
  let service: QuerySqlLevelService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QuerySqlLevelService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlLevelService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QuerySqlLevelService);
  });

  // 🧪 Tests

  describe("compileLevel", () => {
    it.each([
      ["weight", undefined, "Unknown field weight."],
      ["color", ["pink"], "Unknown value pink."],
      ["material", ["glass"], "Unknown value glass."],
      ["words", undefined, "words cannot be grouped by."],
      ["name", ["a\0b"], "a\0b is not a text value."],
      ["color", ["\0"], "\0 is not a text value."],
    ])("refuses a level of %s headed %j", async (field, headings, message) => {
      expect.hasAssertions();

      await expect(
        service.compileLevel(
          { field, headings, page: { limit: 1, offset: 0 } },
          levelMap(),
          new QuerySqlBinder(),
        ),
      ).rejects.toThrow(new RangeError(message));
    });

    it.each([
      ["SQL", { aggregate: "sum", name: "part", sql: `n."id"` }],
      ["aggregate", { aggregate: "max", name: "part", sql: `n."rank"` }],
    ] as const)(
      "refuses two measures of one name and another %s",
      async (_part, measure) => {
        expect.hasAssertions();

        const first = {
          aggregate: "sum",
          name: "part",
          sql: `n."rank"`,
        } as const;
        const metrics = [
          { measures: [first, first], slug: "one", sql: `"part"` },
          { measures: [measure], slug: "two", sql: `"part"` },
        ];

        await expect(
          service.compileLevel(
            { field: "rank", metrics, page: { limit: 1, offset: 0 } },
            levelMap(),
            new QuerySqlBinder(),
          ),
        ).rejects.toThrow("Two measures are named part.");
      },
    );
  });
});
