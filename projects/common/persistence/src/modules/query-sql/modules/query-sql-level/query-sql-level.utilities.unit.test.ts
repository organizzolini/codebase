import { describe, expect, it } from "vitest";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";

import { compileLevel } from "./query-sql-level.utilities";

import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";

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

// 🧪 Tests

describe(compileLevel, () => {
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
      compileLevel(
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
        compileLevel(
          { field: "rank", metrics, page: { limit: 1, offset: 0 } },
          levelMap(),
          new QuerySqlBinder(),
        ),
      ).rejects.toThrow("Two measures are named part.");
    },
  );
});
