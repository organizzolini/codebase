import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlPropertiesService } from "../query-sql-properties/query-sql-properties.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import { QuerySqlGroupingService } from "./query-sql-grouping.service";

import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";
import type { HeadingSql } from "./query-sql-grouping.types";

const PROVIDERS = [
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
];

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
function facetMap(): QuerySqlMap {
  const map = querySqlFixtureMap("postgres");

  return {
    ...map,
    read: (slug) => (slug === "words" ? UNGROUPED : map.read(slug)),
  };
}

describe(QuerySqlGroupingService, () => {
  let service: QuerySqlGroupingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QuerySqlGroupingService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlGroupingService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QuerySqlGroupingService);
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
          map: facetMap(),
        }),
      ).toThrow(new RangeError(message));
    });

    it("heads a record by its own column, ordered by its bytes", () => {
      expect(
        service.compileHeadingJoin("name", {
          alias: `"g"`,
          binder: new QuerySqlBinder(),
          map: facetMap(),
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
        kind: "link",
        table: { item: "item", table: "links", type: "uuid", value: "value" },
        values: ["oak"],
      };

      return service.compileHeadingJoin("material", {
        alias: `"g"`,
        binder: new QuerySqlBinder(),
        map: { ...facetMap(), read: () => storage },
      });
    };

    it("drops a record's repeats only where a heading has several ids", () => {
      expect(headLink(["one", "two"]).join).toContain("(select distinct ");
      expect(headLink(["one"]).join).not.toContain("distinct");
    });

    it("joins nothing for a link whose values have no ids", () => {
      expect(headLink([])).toStrictEqual({
        join: "",
        rank: "null::integer",
        slug: "null::varchar",
      });
    });
  });

  describe("compileFacet", () => {
    it.each([
      ["weight", "Unknown field weight."],
      ["words", "words cannot be grouped by."],
      ["name-weight", "name-weight cannot be grouped by."],
    ])("refuses a facet of %s", async (field, message) => {
      expect.hasAssertions();

      await expect(
        service.compileFacet(
          { field, page: { limit: 1, offset: 0 } },
          facetMap(),
          new QuerySqlBinder(),
        ),
      ).rejects.toThrow(new RangeError(message));
    });

    it.each([
      ["rank", "years", "rank has no properties."],
      ["material", "height", "Unknown property height."],
    ])("refuses a facet of %s with its %s", async (field, slug, message) => {
      expect.hasAssertions();

      await expect(
        service.compileFacet(
          { field, page: { limit: 1, offset: 0 }, properties: [slug] },
          facetMap(),
          new QuerySqlBinder(),
        ),
      ).rejects.toThrow(new RangeError(message));
    });

    it.each([
      ["rank", "years", "rank has no properties."],
      ["material", "height", "Unknown field height."],
      ["material", "mean", "Unknown field mean."],
      ["material", "untold", "untold cannot be sorted by."],
      ["material", 'count" desc; --', 'Unknown field count" desc; --.'],
    ])("refuses to order %s by %s", async (field, slug, message) => {
      expect.hasAssertions();

      await expect(
        service.compileFacet(
          {
            field,
            page: { limit: 1, offset: 0 },
            sorting: [{ field: slug, order: "ascending" }],
          },
          facetMap(),
          new QuerySqlBinder(),
        ),
      ).rejects.toThrow(new RangeError(message));
    });

    it.each<[string, string[], string[], string[], number]>([
      [
        "after paging, to show it",
        [],
        ["pagination", "described"],
        ["full-title"],
        1,
      ],
      [
        "before paging, to order by it",
        ["years"],
        ["described"],
        ["full-title"],
        1,
      ],
      ["not at all, to order by the count", ["count"], [], [], 0],
    ])(
      "joins the entity %s",
      async (_name, sorted, clauses, properties, joins) => {
        expect.hasAssertions();

        const { sql } = await service.compileFacet(
          {
            field: "color",
            page: { limit: 1, offset: 0 },
            properties,
            sorting: sorted.map((field) => ({ field, order: "ascending" })),
          },
          facetMap(),
          new QuerySqlBinder(),
        );

        expect(
          [...sql.matchAll(/"(\w+)" as \(/g)].map(([, name]) => name),
        ).toStrictEqual(["grouping", "headed", ...clauses]);
        expect([...sql.matchAll(/from "item_color_source"/g)]).toHaveLength(
          joins,
        );
      },
    );

    it.each(["count", "items", "slug", "total", "mean"])(
      "refuses a property named as the %s column",
      async (slug) => {
        expect.hasAssertions();

        const metrics = [{ measures: [], slug: "mean", sql: `"count"` }];
        const map: QuerySqlMap = {
          ...facetMap(),
          entityOf: () => ({
            from: "entities as e",
            key: `e."slug"`,
            read: () => undefined,
            termsOf: () => [`e."title"`],
          }),
        };

        await expect(
          service.compileFacet(
            {
              field: "material",
              metrics,
              page: { limit: 1, offset: 0 },
              properties: [slug],
            },
            map,
            new QuerySqlBinder(),
          ),
        ).rejects.toThrow(`Two columns are named ${slug}.`);
      },
    );

    it("refuses a distinct count over flags", async () => {
      expect.hasAssertions();

      const measures = [
        { aggregate: "sum", name: "total", sql: `n."rank"` },
        { aggregate: "count-distinct", name: "ranks", sql: `n."rank"` },
      ] as const;

      await expect(
        service.compileFacet(
          {
            field: "color",
            metrics: [{ measures, slug: "ranks", sql: `"ranks"` }],
            page: { limit: 1, offset: 0 },
          },
          facetMap(),
          new QuerySqlBinder(),
        ),
      ).rejects.toThrow(
        new RangeError("color cannot count the distinct values of ranks."),
      );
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
          service.compileFacet(
            { field: "rank", metrics, page: { limit: 1, offset: 0 } },
            facetMap(),
            new QuerySqlBinder(),
          ),
        ).rejects.toThrow("Two measures are named part.");
      },
    );
  });
});
