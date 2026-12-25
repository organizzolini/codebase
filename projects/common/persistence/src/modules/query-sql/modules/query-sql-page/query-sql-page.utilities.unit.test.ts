import { describe, expect, it, vi } from "vitest";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";

import { compilePage } from "./query-sql-page.utilities";

import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";

// 🧩 Helpers

/** A project's filter keeping every record. */
const keepAll = async (): Promise<string> => {
  const condition = await Promise.resolve("true");

  return condition;
};

/** A project's attribute with no sort key. */
const UNSORTED: QuerySqlStorage = {
  filter: keepAll,
  kind: "custom",
};

/** The fixture's map, `words` having no sort key. */
function pageMap(): QuerySqlMap {
  const map = querySqlFixtureMap("postgres");

  return {
    ...map,
    read: (slug) => (slug === "words" ? UNSORTED : map.read(slug)),
  };
}

// 🧪 Tests

describe(compilePage, () => {
  it.each([
    ["weight", "Unknown field weight."],
    ["words", "words cannot be sorted by."],
  ])("refuses to sort by %s", async (field, message) => {
    expect.hasAssertions();

    await expect(
      compilePage(
        {
          page: { limit: 1, offset: 0 },
          sorting: [{ field, order: "ascending" }],
        },
        pageMap(),
        new QuerySqlBinder(),
      ),
    ).rejects.toThrow(new RangeError(message));
  });

  it("gives a project's paging the keys, ties last", async () => {
    expect.hasAssertions();

    const paging = vi.fn<NonNullable<QuerySqlMap["paging"]>>(() => ({
      clauses: [`"pagination" as (select 1 as "id", 1 as "position")`],
      total: "1",
    }));
    const binder = new QuerySqlBinder();

    const { sort, sql } = await compilePage(
      {
        page: { limit: 2, offset: 4 },
        sorting: [{ field: "name", order: "descending" }],
      },
      { ...pageMap(), paging, ties: [`n."rank"`, `n."id"`] },
      binder,
    );

    expect(paging).toHaveBeenCalledExactlyOnceWith({
      binder,
      keys: [
        { direction: "desc", field: "name", name: `"key_1"` },
        { direction: "asc", field: undefined, name: `"key_2"` },
        { direction: "asc", field: undefined, name: `"id"` },
      ],
      limit: 2,
      offset: 4,
      source: `"sorting"`,
    });
    // A second copy of the id would cost a second scan of its column.
    expect(sql).not.toContain(`n."id" as "key_`);
    expect(sort).toStrictEqual([`p."position"`, `p."id"`]);
  });
});
