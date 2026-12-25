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
});
