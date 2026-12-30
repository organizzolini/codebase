import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  QUERY_SQL_ENGINES,
  querySqlFixtureMap,
  startQuerySqlFixture,
} from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlPropertiesService } from "../query-sql-properties/query-sql-properties.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import { QuerySqlGroupingService } from "./query-sql-grouping.service";

import type { QuerySqlFixture } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import type {
  QuerySqlGroupingQuery,
  QuerySqlMap,
  QuerySqlMetric,
} from "../../query-sql.types";

// 🏷️ Types

/** A facet and the headings it lists, with their counts. */
type Case = readonly [
  string,
  Partial<QuerySqlGroupingQuery> & Pick<QuerySqlGroupingQuery, "field">,
  readonly (readonly [string, number])[],
  number,
];

/** One row of a facet. */
interface Row {
  readonly count: null | number;
  readonly items: number;
  readonly [column: string]: null | number | readonly string[] | string;
  readonly slug: null | string;
  readonly total: number;
}

// 🧩 Helpers

/** A project's filter keeping every record. */
const keepAll = async (): Promise<string> => {
  const condition = await Promise.resolve("true");

  return condition;
};

const PAGE = { limit: 100, offset: 0 };

const RANK = { aggregate: "sum", name: "rank_sum", sql: `n."rank"` } as const;

const LOW = { aggregate: "min", name: "low", sql: `n."rank"` } as const;

const HIGH = { aggregate: "max", name: "high", sql: `n."rank"` } as const;

const METRICS: readonly QuerySqlMetric[] = [
  { measures: [RANK], slug: "mean", sql: `"rank_sum" / "count"` },
  {
    measures: [RANK, LOW, HIGH],
    slug: "per-spread",
    sql: `"rank_sum" / nullif("high" - "low", 0)`,
  },
];

/** A filter keeping some records. */
const LOW_RANKS = {
  condition: { field: "rank", operator: "at-most", values: ["6"] },
} as const;

/** A filter keeping no record. */
const NOTHING = {
  condition: { field: "rank", operator: "is", values: ["99"] },
} as const;

/** The headings ordered by their counts. */
const BY_COUNT = {
  ascending: [{ field: "count", order: "ascending" }],
  descending: [{ field: "count", order: "descending" }],
} as const;

/** A metric null for blue, whose ranks sum to 8. */
const PARTIAL: QuerySqlMetric = {
  measures: [RANK],
  slug: "partial",
  sql: `nullif("rank_sum", 8)`,
};

/** The distinct first letters, no value for a record with no name. */
const INITIALS = {
  aggregate: "count-distinct",
  name: "initials",
  sql: `lower(substr(n."name", 1, 1))`,
} as const;

/** The distinct ranks, no value for two records. */
const RANKS = {
  aggregate: "count-distinct",
  name: "ranks",
  sql: `n."rank"`,
} as const;

/** Distinct counts of a text and of a number. */
const DISTINCT: readonly QuerySqlMetric[] = [INITIALS, RANKS].map(
  (measure) => ({
    measures: [measure],
    slug: measure.name,
    sql: `"${measure.name}"`,
  }),
);

/** What orders a facet, and its headings both ways. */
const SORTED: readonly (readonly [
  string,
  Pick<QuerySqlGroupingQuery, "field" | "metrics">,
  string,
  Readonly<Record<"ascending" | "descending", readonly string[]>>,
])[] = [
  [
    "a text property",
    { field: "color" },
    "full-title",
    {
      ascending: ["blue", "green", "red", "other"],
      descending: ["red", "green", "blue", "other"],
    },
  ],
  [
    "a property two entities lack",
    { field: "color" },
    "weight",
    {
      ascending: ["red", "blue", "green", "other"],
      descending: ["red", "blue", "green", "other"],
    },
  ],
  [
    "a period, one heading having no entity",
    { field: "material" },
    "years",
    {
      ascending: ["wood", "oak", "metal", "other"],
      descending: ["oak", "wood", "metal", "other"],
    },
  ],
  [
    "a metric, two headings tied",
    { field: "color", metrics: METRICS },
    "mean",
    {
      ascending: ["green", "blue", "red", "other"],
      descending: ["blue", "red", "green", "other"],
    },
  ],
  [
    "a metric one heading lacks",
    { field: "color", metrics: [PARTIAL] },
    "partial",
    {
      ascending: ["green", "red", "blue", "other"],
      descending: ["red", "green", "blue", "other"],
    },
  ],
  [
    "a distinct count",
    { field: "material", metrics: DISTINCT },
    "initials",
    {
      ascending: ["metal", "oak", "wood", "other"],
      descending: ["wood", "oak", "metal", "other"],
    },
  ],
  [
    "the count",
    { field: "color" },
    "count",
    {
      ascending: ["blue", "green", "red", "other"],
      descending: ["green", "red", "blue", "other"],
    },
  ],
  [
    "a menu's own order",
    { field: "color" },
    "color",
    {
      ascending: ["blue", "green", "red", "other"],
      descending: ["red", "green", "blue", "other"],
    },
  ],
  [
    "a number's own order",
    { field: "rank" },
    "rank",
    {
      ascending: ["1", "2", "3", "4", "5", "6", "7", "10", "12", "other"],
      descending: ["12", "10", "7", "6", "5", "4", "3", "2", "1", "other"],
    },
  ],
];

/** Each column's and project's own headings, in their keys' order. */
const KEYED: readonly Case[] = [
  [
    "a number's values",
    { field: "rank" },
    [
      ["1", 1],
      ["2", 2],
      ["3", 1],
      ["4", 1],
      ["5", 1],
      ["6", 1],
      ["7", 1],
      ["10", 1],
      ["12", 1],
      ["other", 2],
    ],
    12,
  ],
  [
    "a double's values, a whole one without its fraction",
    { field: "score" },
    [
      ["1.5", 1],
      ["2.5", 2],
      ["3.5", 1],
      ["4.5", 1],
      ["5.5", 1],
      ["6.5", 1],
      ["7.5", 1],
      ["10.5", 1],
      ["12", 1],
      ["other", 2],
    ],
    12,
  ],
  [
    "a boolean's values",
    { field: "active" },
    [
      ["false", 6],
      ["true", 4],
      ["other", 2],
    ],
    12,
  ],
  [
    "a text's values, a literal `other` among them",
    { field: "name" },
    [
      ["100% sure", 1],
      ["Alphabet", 1],
      ["Delta", 1],
      ["O'Neil", 1],
      ["a.b", 1],
      ["alpha", 1],
      ["axb", 1],
      ["beta", 1],
      ["gamma", 1],
      ["other", 1],
      ["under_score", 1],
      ["other", 1],
    ],
    12,
  ],
  [
    "a project's own keys",
    { field: "initial" },
    [
      ["1", 1],
      ["a", 4],
      ["b", 1],
      ["d", 1],
      ["g", 1],
      ["o", 2],
      ["u", 1],
      ["other", 1],
    ],
    12,
  ],
  [
    "keys by count, `other` last",
    { field: "rank", sorting: BY_COUNT.descending },
    [
      ["2", 2],
      ["1", 1],
      ["3", 1],
      ["4", 1],
      ["5", 1],
      ["6", 1],
      ["7", 1],
      ["10", 1],
      ["12", 1],
      ["other", 2],
    ],
    12,
  ],
];

/** Flags' and links' headings, in menu order. */
const LISTED: readonly Case[] = [
  [
    "flags",
    { field: "color" },
    [
      ["blue", 2],
      ["green", 4],
      ["red", 4],
      ["other", 5],
    ],
    12,
  ],
  [
    "links, once a record however many ids link it",
    { field: "material" },
    [
      ["wood", 5],
      ["oak", 3],
      ["metal", 3],
      ["other", 6],
    ],
    12,
  ],
  [
    "flags, fewest first and `other` last",
    { field: "color", sorting: BY_COUNT.ascending },
    [
      ["blue", 2],
      ["green", 4],
      ["red", 4],
      ["other", 5],
    ],
    12,
  ],
  [
    "flags, most first and `other` last",
    { field: "color", sorting: BY_COUNT.descending },
    [
      ["green", 4],
      ["red", 4],
      ["blue", 2],
      ["other", 5],
    ],
    12,
  ],
  [
    "a linked number, 0 for none of it",
    { field: "hardness" },
    [
      ["0", 8],
      ["2", 3],
      ["7.5", 1],
    ],
    12,
  ],
  [
    "links, fewest first",
    { field: "material", sorting: BY_COUNT.ascending },
    [
      ["oak", 3],
      ["metal", 3],
      ["wood", 5],
      ["other", 6],
    ],
    12,
  ],
  [
    "what an opened path keeps",
    { field: "material", paths: [[{ field: "color", value: "red" }]] },
    [
      ["wood", 4],
      ["oak", 2],
      ["metal", 2],
    ],
    4,
  ],
  [
    "what one of a record's entities keeps, each record once",
    {
      field: "color",
      filter: {
        condition: {
          field: "material-full-title",
          operator: "any",
          values: [],
        },
      },
    },
    [
      ["blue", 2],
      ["green", 2],
      ["red", 4],
    ],
    5,
  ],
  [
    "what a property's filter and an opened property keep",
    {
      field: "material",
      filter: {
        not: {
          condition: { field: "name-weight", operator: "is", values: ["5"] },
        },
      },
      paths: [[{ field: "color-weight", value: "7" }]],
    },
    [
      ["wood", 2],
      ["oak", 1],
      ["metal", 1],
    ],
    2,
  ],
  [
    "what a path of two keeps",
    {
      field: "color",
      paths: [
        [
          { field: "rank", value: "other" },
          { field: "material", value: "other" },
        ],
      ],
    },
    [
      ["green", 1],
      ["other", 1],
    ],
    2,
  ],
  [
    "what a filter and a path keep",
    {
      field: "color",
      filter: {
        condition: { field: "rank", operator: "at-most", values: ["2"] },
      },
      paths: [[{ field: "initial", value: "a" }]],
    },
    [
      ["green", 1],
      ["red", 2],
      ["other", 1],
    ],
    3,
  ],
];

/** Every attribute a facet can group by. */
const FIELDS = [
  "active",
  "born",
  "color",
  "hardness",
  "initial",
  "key",
  "material",
  "name",
  "rank",
  "score",
  "seen",
];

describe(QuerySqlGroupingService, () => {
  let service: QuerySqlGroupingService;
  let querySqlFilteringService: QuerySqlFilteringService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QuerySqlGroupingService, {
      providers: [
        QuerySqlEntityService,
        QuerySqlFilteringService,
        QuerySqlPropertiesService,
        QuerySqlSelectingService,
        QuerySqlSortingService,
      ],
    }));
    ({ instance: querySqlFilteringService } = await buildTestingModule(
      QuerySqlFilteringService,
      { providers: [QuerySqlEntityService] },
    ));
  });

  // 🧪 Tests

  describe("compileFacet", () => {
    let fixture: QuerySqlFixture;

    beforeAll(async () => {
      fixture = await startQuerySqlFixture();
    });

    afterAll(async () => {
      await fixture.stop();
    });

    /** The rows of each path's facet, in the paths' order. */
    async function facets(
      map: QuerySqlMap,
      query: Case[1] & Pick<Partial<QuerySqlGroupingQuery>, "page">,
    ): Promise<Row[][]> {
      const binder = new QuerySqlBinder();
      const { sort, sql } = await service.compileFacet(
        { page: PAGE, ...query },
        map,
        binder,
      );

      const rows = await fixture.select<Row & { path: number }>(
        sql,
        sort,
        binder.parameters,
      );

      return (query.paths ?? [[]]).map((_path, at) =>
        rows.flatMap(({ path, ...row }) => (path === at ? [row] : [])),
      );
    }

    /** The one facet's rows. */
    async function facet(...asked: Parameters<typeof facets>): Promise<Row[]> {
      const [rows = []] = await facets(...asked);

      return rows;
    }

    describe.each(QUERY_SQL_ENGINES)("on %s", (engine) => {
      const map = querySqlFixtureMap(engine);

      it.each([...LISTED, ...KEYED])(
        "lists %s",
        async (_name, query, headings, items) => {
          expect.hasAssertions();

          const total = headings.length;

          await expect(facet(map, query)).resolves.toStrictEqual(
            headings.map(([slug, count]) => ({ count, items, slug, total })),
          );
        },
      );

      it.each<[string, Pick<QuerySqlGroupingQuery, "properties" | "sorting">]>([
        ...FIELDS.map((field): [string, object] => [field, {}]),
        ["color", { properties: ["full-title", "years"] }],
        [
          "material",
          {
            properties: ["weight"],
            sorting: [
              { field: "years", order: "descending" },
              { field: "mean", order: "ascending" },
            ],
          },
        ],
      ])(
        "reads %s under several paths as under each alone, asked %j",
        async (field, asked) => {
          expect.hasAssertions();

          const query = {
            field,
            filter: LOW_RANKS,
            metrics: METRICS,
            page: { limit: 2, offset: 1 },
            ...asked,
          };
          const paths = [
            [{ field: "color", value: "red" }],
            // Shares records with the first, and holds none at all.
            [{ field: "material", value: "wood" }],
            [{ field: "rank", value: "12" }],
          ];
          const alone = await Promise.all(
            paths.map(async (path) => facet(map, { ...query, paths: [path] })),
          );

          await expect(facets(map, { ...query, paths })).resolves.toStrictEqual(
            alone,
          );
        },
      );

      it.each(
        FIELDS.flatMap((field) => [
          [field, "under a filter", LOW_RANKS] as const,
          [field, "unfiltered", undefined] as const,
        ]),
      )(
        "counts under each %s heading %s what opening it keeps",
        async (field, _filtered, filter) => {
          expect.hasAssertions();

          const rows = await facet(map, { field, filter });

          for (const { count, slug } of rows) {
            const binder = new QuerySqlBinder();
            const conditions = [
              await querySqlFilteringService.compileFilter(filter, map, binder),
              await querySqlFilteringService.compileHeading(
                { field, value: slug ?? "" },
                map,
                binder,
              ),
            ];
            const kept = await fixture.select(
              `select n."id" as "id" from ${map.items.from}${binder.joins(map.items.id)} where ${conditions.join(" and ")}`,
              [`"id"`],
              binder.parameters,
            );

            expect({ count: kept.length, slug }).toStrictEqual({ count, slug });
          }

          expect(rows.length).toBeGreaterThan(0);
        },
      );

      it.each(FIELDS.filter((field) => map.read(field)?.kind !== "flags"))(
        "joins to each record the %s headings its facet lists",
        async (field) => {
          expect.hasAssertions();

          const binder = new QuerySqlBinder();
          const { join, slug } = service.compileHeadingJoin(field, {
            alias: `"g"`,
            binder,
            map,
          });
          // By the bare slug, as a record may itself be named `other`.
          const joined = await fixture.select<Pick<Row, "count" | "slug">>(
            `select coalesce("slug", 'other') as "slug", "count" from (select ${slug} as "slug", count(*)::integer as "count" from ${map.items.from}${binder.joins(map.items.id)}${join} group by 1) as s`,
            [`"slug"`, `"count"`],
            binder.parameters,
          );
          const listed = await facet(map, { field });

          expect(
            joined
              .map((row) => `${String(row.slug)} ${String(row.count)}`)
              .toSorted(),
          ).toStrictEqual(
            listed
              .map((row) => `${String(row.slug)} ${String(row.count)}`)
              .toSorted(),
          );
        },
      );

      it.each([...FIELDS])(
        "gives %s one row of no heading when nothing is kept",
        async (field) => {
          expect.hasAssertions();

          await expect(
            facet(map, { field, filter: NOTHING, metrics: METRICS }),
          ).resolves.toStrictEqual([
            {
              count: null,
              items: 0,
              mean: null,
              "per-spread": null,
              slug: null,
              total: 0,
            },
          ]);
        },
      );

      it.each([
        ["color", ["green", "red"]],
        ["material", ["oak", "metal"]],
        ["rank", ["2", "3"]],
      ])("pages %s headings", async (field, slugs) => {
        expect.hasAssertions();

        const second = await facet(map, {
          field,
          page: { limit: 2, offset: 1 },
        });
        const past = await facet(map, {
          field,
          page: { limit: 2, offset: 50 },
        });

        expect(second.map(({ slug }) => slug)).toStrictEqual(slugs);
        expect(past).toStrictEqual([
          { count: null, items: 12, slug: null, total: second[0]?.total },
        ]);
      });

      it.each([
        [
          "color",
          [
            ["blue", 4, 4],
            ["green", 2.25, 4.5],
            ["red", 4, 16 / 9],
            ["other", 5.4, 2.7],
          ],
        ],
        [
          "material",
          [
            ["wood", 4.2, 21 / 9],
            ["oak", 10 / 3, 10 / 3],
            ["metal", 17 / 3, 17 / 7],
            ["other", 4.5, 2.7],
          ],
        ],
        [
          "active",
          [
            ["false", 6, 3.6],
            ["true", 4, 16 / 6],
            ["other", null, null],
          ],
        ],
      ])("measures each %s heading", async (field, expected) => {
        expect.hasAssertions();

        const rows = await facet(map, { field, metrics: METRICS });

        expect(
          rows.map((row) => [row.slug, row["mean"], row["per-spread"]]),
        ).toStrictEqual(expected);
      });

      it.each([
        [
          "material",
          [
            ["wood", 5, 4, 5],
            ["oak", 3, 3, 3],
            ["metal", 3, 2, 3],
            ["other", 6, 4, 4],
          ],
        ],
        [
          "active",
          [
            ["false", 6, 4, 5],
            ["true", 4, 3, 4],
            ["other", 2, 1, 0],
          ],
        ],
      ])(
        "counts a value once under each %s heading, and no value not at all",
        async (field, expected) => {
          expect.hasAssertions();

          const rows = await facet(map, { field, metrics: DISTINCT });

          expect(
            rows.map((row) => [
              row.slug,
              row.count,
              row["initials"],
              row["ranks"],
            ]),
          ).toStrictEqual(expected);
        },
      );

      it.each(
        // Two of `name`'s headings read `other`, so opening one is ambiguous.
        FIELDS.flatMap((field) =>
          field === "name" || map.read(field)?.kind === "flags"
            ? []
            : ([
                [field, "unfiltered", undefined, []],
                [field, "under a filter", LOW_RANKS, []],
                [
                  field,
                  "in a path",
                  undefined,
                  [{ field: "color", value: "green" }],
                ],
              ] as const),
        ),
      )(
        "agrees with a plain distinct count under each %s heading %s",
        async (field, _kept, filter, path) => {
          expect.hasAssertions();

          const rows = await facet(map, {
            field,
            filter,
            metrics: DISTINCT,
            paths: [path],
          });

          for (const { initials, ranks, slug } of rows) {
            const binder = new QuerySqlBinder();
            const conditions = [
              await querySqlFilteringService.compileFilter(filter, map, binder),
            ];
            for (const heading of [...path, { field, value: slug ?? "" }]) {
              conditions.push(
                await querySqlFilteringService.compileHeading(
                  heading,
                  map,
                  binder,
                ),
              );
            }
            const plain = await fixture.select(
              `select count(distinct ${INITIALS.sql})::integer as "initials", count(distinct ${RANKS.sql})::integer as "ranks" from ${map.items.from}${binder.joins(map.items.id)} where ${conditions.join(" and ")}`,
              [`"initials"`],
              binder.parameters,
            );

            expect(plain).toStrictEqual([{ initials, ranks }]);
          }

          expect(rows.length).toBeGreaterThan(0);
        },
      );

      it("gives null for a division by zero", async () => {
        expect.hasAssertions();

        const [first] = await facet(map, { field: "rank", metrics: METRICS });

        expect(first).toStrictEqual({
          count: 1,
          items: 12,
          mean: 1,
          "per-spread": null,
          slug: "1",
          total: 10,
        });
      });

      it("groups flags whose terms read several columns", async () => {
        expect.hasAssertions();

        const own: QuerySqlMap = {
          ...map,
          read: () => ({
            columnOf: (slug) =>
              slug === "warm"
                ? `(n."is_red" or n."is_green")`
                : `(n."is_blue" and not n."is_red")`,
            kind: "flags",
            values: ["warm", "cool"],
          }),
        };

        await expect(facet(own, { field: "mood" })).resolves.toStrictEqual([
          { count: 6, items: 12, slug: "warm", total: 3 },
          { count: 1, items: 12, slug: "cool", total: 3 },
          { count: 5, items: 12, slug: "other", total: 3 },
        ]);
      });

      it("writes a project's keys as its own slugs", async () => {
        expect.hasAssertions();

        const own: QuerySqlMap = {
          ...map,
          read: () => ({
            filter: keepAll,
            headings: () => `n."rank"`,
            kind: "custom",
            slug: (key) => `'r' || ${key}::text`,
          }),
        };

        await expect(
          facet(own, { field: "any", page: { limit: 2, offset: 0 } }),
        ).resolves.toStrictEqual([
          { count: 1, items: 12, slug: "r1", total: 10 },
          { count: 2, items: 12, slug: "r2", total: 10 },
        ]);
      });

      it("counts every record under `other` when no linked value has an id", async () => {
        expect.hasAssertions();

        const own: QuerySqlMap = {
          ...map,
          read: (slug) => {
            const storage = map.read(slug);

            return storage?.kind === "link"
              ? { ...storage, values: ["cloth"] }
              : storage;
          },
        };

        await expect(facet(own, { field: "material" })).resolves.toStrictEqual([
          { count: 12, items: 12, slug: "other", total: 1 },
        ]);
      });

      it("shows each of a record's headings its own properties", async () => {
        expect.hasAssertions();

        // Records 3 and 5 are both wood and oak.
        const rows = await facet(map, {
          field: "material",
          filter: {
            or: ["3", "5"].map((rank) => ({
              condition: { field: "rank", operator: "is", values: [rank] },
            })),
          },
          metrics: METRICS.slice(0, 1),
          properties: ["years", "full-title", "weight", "years"],
        });

        expect(rows).toStrictEqual([
          {
            count: 2,
            "full-title": ['Wood, "hard"'],
            items: 2,
            mean: 4,
            slug: "wood",
            total: 3,
            weight: ["5"],
            years: ["1", "10"],
          },
          {
            count: 2,
            "full-title": ["Oak"],
            items: 2,
            mean: 4,
            slug: "oak",
            total: 3,
            weight: [],
            years: ["4", ""],
          },
          {
            count: 1,
            "full-title": null,
            items: 2,
            mean: 3,
            slug: "metal",
            total: 3,
            weight: null,
            years: null,
          },
        ]);
      });

      it("reads each nested facet's own properties", async () => {
        expect.hasAssertions();

        const properties = ["full-title", "years"];
        const outer = await facet(map, { field: "color", properties });
        const inner = await facet(map, {
          field: "material",
          paths: [[{ field: "color", value: "red" }]],
          properties,
        });

        expect(
          [...outer, ...inner].map((row) => [
            row.slug,
            row.count,
            row["full-title"],
            row["years"],
          ]),
        ).toStrictEqual([
          ["blue", 2, ["Blue"], ["", "3"]],
          ["green", 4, ["Green"], []],
          ["red", 4, ["Red"], ["2", "3"]],
          ["other", 5, null, null],
          ["wood", 4, ['Wood, "hard"'], ["1", "10"]],
          ["oak", 2, ["Oak"], ["4", ""]],
          ["metal", 2, null, null],
        ]);
      });

      it("gives the records with no value none, not an entity named `other`", async () => {
        expect.hasAssertions();

        const rows = await facet(
          { ...map, entityOf: () => map.entityOf?.("material") },
          { field: "name", properties: ["full-title"] },
        );

        expect(
          rows
            .filter(({ slug }) => slug === "other")
            .map((row) => row["full-title"]),
        ).toStrictEqual([["Decoy"], null]);
      });

      it("reads a property named as a statement's own part", async () => {
        expect.hasAssertions();

        const rows = await facet(map, {
          field: "color",
          page: { limit: 1, offset: 0 },
          properties: ["key"],
        });

        expect(rows).toStrictEqual([
          { count: 2, items: 12, key: ["Blue"], slug: "blue", total: 4 },
        ]);
      });

      it("reads the properties of the page's headings alone", async () => {
        expect.hasAssertions();

        const query = { field: "material", properties: ["weight"] };
        const second = await facet(map, {
          ...query,
          page: { limit: 1, offset: 1 },
        });
        const past = await facet(map, {
          ...query,
          page: { limit: 1, offset: 50 },
        });

        expect(second).toStrictEqual([
          { count: 3, items: 12, slug: "oak", total: 4, weight: [] },
        ]);
        expect(past).toStrictEqual([
          { count: null, items: 12, slug: null, total: 4, weight: null },
        ]);
      });

      it.each(
        SORTED.flatMap(([name, query, slug, slugs]) => [
          [name, "ascending", query, slug, slugs.ascending] as const,
          [name, "descending", query, slug, slugs.descending] as const,
        ]),
      )(
        "orders headings by %s, %s, on every page",
        async (_name, order, query, field, slugs) => {
          expect.hasAssertions();

          const sorted = { ...query, sorting: [{ field, order }] };
          const rows = await facet(map, sorted);
          const paged: Row[] = [];
          for (const offset of slugs.keys()) {
            paged.push(
              ...(await facet(map, { ...sorted, page: { limit: 1, offset } })),
            );
          }

          expect(rows.map(({ slug }) => slug)).toStrictEqual(slugs);
          expect(paged).toStrictEqual(rows);
        },
      );

      it("measures what a property's filter keeps, ordered by a property", async () => {
        expect.hasAssertions();

        const rows = await facet(map, {
          field: "color",
          filter: {
            condition: {
              field: "color-weight",
              operator: "at-least",
              values: ["7"],
            },
          },
          metrics: METRICS.slice(0, 1),
          sorting: [{ field: "full-title", order: "descending" }],
        });

        expect(
          rows.map(({ count, items, mean, slug }) => [
            slug,
            count,
            mean,
            items,
          ]),
        ).toStrictEqual([
          ["red", 4, 4, 4],
          ["green", 2, 2.5, 4],
          ["blue", 1, 3, 4],
        ]);
      });

      it("orders by each sort in turn", async () => {
        expect.hasAssertions();

        const sorting = [
          { field: "count", order: "descending" },
          { field: "full-title", order: "descending" },
        ] as const;
        const rows = await facet(map, { field: "color", sorting });

        expect(rows.map(({ slug }) => slug)).toStrictEqual([
          "red",
          "green",
          "blue",
          "other",
        ]);
      });

      it("shows the page's properties under a property's order", async () => {
        expect.hasAssertions();

        const query = {
          field: "material",
          properties: ["years", "full-title"],
          sorting: [{ field: "years", order: "descending" }],
        } as const;
        const second = await facet(map, {
          ...query,
          page: { limit: 1, offset: 1 },
        });
        const past = await facet(map, {
          ...query,
          page: { limit: 1, offset: 50 },
        });

        expect(second).toStrictEqual([
          {
            count: 5,
            "full-title": ['Wood, "hard"'],
            items: 12,
            slug: "wood",
            total: 4,
            years: ["1", "10"],
          },
        ]);
        expect(past).toStrictEqual([
          {
            count: null,
            "full-title": null,
            items: 12,
            slug: null,
            total: 4,
            years: null,
          },
        ]);
      });

      it("orders a value named `other` by its entity, and Other last", async () => {
        expect.hasAssertions();

        const rows = await facet(
          { ...map, entityOf: () => map.entityOf?.("material") },
          { field: "name", sorting: [{ field: "weight", order: "ascending" }] },
        );
        const slugs = rows.map(({ slug }) => slug);

        expect([slugs[0], slugs[1], slugs.at(-1)]).toStrictEqual([
          "other",
          "100% sure",
          "other",
        ]);
      });

      it("binds what a property's own sort key binds", async () => {
        expect.hasAssertions();

        const entity = map.entityOf?.("color");
        const own: QuerySqlMap = {
          ...map,
          entityOf: () =>
            entity && {
              ...entity,
              read: () => ({
                filter: keepAll,
                kind: "custom",
                sortKey: (binder) =>
                  `(select e."slug" = "word" from ${binder.with(`select ${binder.bind("green", "text")}::varchar as "word"`)})`,
              }),
            },
        };
        const rows = await facet(own, {
          field: "color",
          sorting: [{ field: "any", order: "descending" }],
        });

        expect(rows.map(({ slug }) => slug)).toStrictEqual([
          "green",
          "blue",
          "red",
          "other",
        ]);
      });

      it("puts a map's common table expressions first", async () => {
        expect.hasAssertions();

        const own: QuerySqlMap = {
          ...map,
          read: () => ({
            filter: keepAll,
            headings: (binder) =>
              `(select "word" from ${binder.with(`select ${binder.bind("all", "text")}::varchar as "word"`)})`,
            kind: "custom",
          }),
        };

        await expect(facet(own, { field: "any" })).resolves.toStrictEqual([
          { count: 12, items: 12, slug: "all", total: 1 },
        ]);
      });
    });
  });
});
