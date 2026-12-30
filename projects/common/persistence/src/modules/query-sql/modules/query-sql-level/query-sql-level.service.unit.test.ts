import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlFilterService } from "../query-sql-filter/query-sql-filter.service";

import { QuerySqlLevelService } from "./query-sql-level.service";

import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";
import type { HeadingSql } from "./query-sql-level.types";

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

  describe("compileHeadingJoin", () => {
    it.each([
      ["weight", "Unknown field weight."],
      ["words", "words cannot be grouped by."],
    ])("refuses to join %s", (field, message) => {
      expect(() =>
        service.compileHeadingJoin(field, {
          alias: `"g"`,
          binder: new QuerySqlBinder(),
          map: levelMap(),
        }),
      ).toThrow(new RangeError(message));
    });

    it("heads a record by its own column, ordered by its bytes", () => {
      expect(
        service.compileHeadingJoin("name", {
          alias: `"g"`,
          binder: new QuerySqlBinder(),
          map: levelMap(),
        }),
      ).toStrictEqual({
        join: "",
        rank: `n."name" collate "C"`,
        slug: `n."name"::text`,
      });
    });

    /** The headings of a link attribute whose one value has the ids. */
    const headLink = (ids: readonly string[]): HeadingSql => {
      const storage: QuerySqlStorage = {
        idsOf: () => ids,
        item: "item",
        kind: "link",
        table: "links",
        type: "uuid",
        value: "value",
        values: ["oak"],
      };

      return service.compileHeadingJoin("material", {
        alias: `"g"`,
        binder: new QuerySqlBinder(),
        map: { ...levelMap(), read: () => storage },
      });
    };

    it("drops a record's repeats only where a heading has several ids", () => {
      expect(headLink(["one", "two"]).join).toContain("(select distinct n.");
      expect(headLink(["one"]).join).toContain("(select n.");
    });

    it("joins nothing for a link whose values have no ids", () => {
      expect(headLink([])).toStrictEqual({
        join: "",
        rank: "null::integer",
        slug: "null::varchar",
      });
    });
  });

  describe("compileLevel", () => {
    it.each([
      ["weight", "Unknown field weight."],
      ["words", "words cannot be grouped by."],
    ])("refuses a level of %s", async (field, message) => {
      expect.hasAssertions();

      await expect(
        service.compileLevel(
          { field, page: { limit: 1, offset: 0 } },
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
