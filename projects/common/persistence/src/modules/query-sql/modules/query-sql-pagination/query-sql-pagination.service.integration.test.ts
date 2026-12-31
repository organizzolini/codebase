import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  QUERY_SQL_ENGINES,
  QUERY_SQL_IDS,
  querySqlFixtureMap,
  startQuerySqlFixture,
} from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlPropertiesService } from "../query-sql-properties/query-sql-properties.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import { QuerySqlPaginationService } from "./query-sql-pagination.service";

import type { QuerySqlFixture } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import type {
  QuerySqlMap,
  QuerySqlPaginationQuery,
  QuerySqlPagingRequest,
  QuerySqlSorting,
} from "../../query-sql.types";

// 🏷️ Types

/** One row of a page. */
interface Row {
  readonly id: null | string;
  readonly total: number;
}

// 🧩 Helpers

/** A project's filter keeping every record. */
const keepAll = async (): Promise<string> => {
  const condition = await Promise.resolve("true");

  return condition;
};

/** Sorting facets from `field` or `-field`, the latter descending. */
function sortingOf(...fields: readonly string[]): QuerySqlSorting[] {
  return fields.map((field) =>
    field.startsWith("-")
      ? { field: field.slice(1), order: "descending" }
      : { field, order: "ascending" },
  );
}

const PAGE = { limit: 100, offset: 0 };

/** Each sorting with every record's id in its order. */
const SORTED: readonly (readonly [string[], readonly number[]])[] = [
  [[], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]],
  [["rank"], [1, 2, 8, 3, 4, 5, 6, 7, 10, 12, 9, 11]],
  [["-rank"], [12, 10, 7, 6, 5, 4, 3, 2, 8, 1, 9, 11]],
  // `collate "C"`: capitals before small letters, on either engine.
  [["name"], [5, 2, 12, 4, 7, 1, 8, 3, 11, 10, 6, 9]],
  [["-name"], [6, 10, 11, 3, 8, 1, 7, 4, 12, 2, 5, 9]],
  [["active"], [2, 4, 6, 8, 10, 12, 1, 3, 5, 7, 9, 11]],
  [["-key"], [12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 9, 11]],
  // By the first value held in menu order: blue, green, red.
  [["color"], [3, 5, 2, 4, 11, 1, 10, 6, 7, 8, 9, 12]],
  [["-color"], [1, 10, 2, 4, 11, 3, 5, 6, 7, 8, 9, 12]],
  // Wood, oak, metal, cloth.
  [["material"], [1, 2, 3, 5, 10, 4, 6, 7, 8, 9, 11, 12]],
  [["-material"], [4, 1, 2, 3, 5, 10, 6, 7, 8, 9, 11, 12]],
  [["hardness"], [2, 3, 4, 7, 8, 9, 11, 12, 1, 5, 10, 6]],
  [
    ["-hardness", "-material"],
    [6, 1, 5, 10, 4, 2, 3, 7, 8, 9, 11, 12],
  ],
  [["initial"], [5, 1, 2, 7, 8, 3, 12, 11, 4, 10, 6, 9]],
  [["-initial"], [6, 4, 10, 11, 12, 3, 1, 2, 7, 8, 5, 9]],
  [
    ["color", "-rank"],
    [5, 3, 4, 2, 11, 10, 1, 12, 7, 6, 8, 9],
  ],
  [
    ["active", "-color", "name"],
    [10, 2, 4, 12, 8, 6, 1, 5, 3, 7, 11, 9],
  ],
  // By a property: records with no entity, or no value in it, last.
  [["name-full-title"], [1, 4, 10, 3, 2, 5, 6, 7, 8, 9, 11, 12]],
  [["-name-full-title"], [3, 10, 4, 1, 2, 5, 6, 7, 8, 9, 11, 12]],
  [["name-weight"], [10, 1, 3, 2, 4, 5, 6, 7, 8, 9, 11, 12]],
  [["-name-weight"], [1, 3, 10, 2, 4, 5, 6, 7, 8, 9, 11, 12]],
  [["score-weight"], [12, 2, 8, 1, 3, 4, 5, 6, 7, 9, 10, 11]],
  [["name-years"], [1, 10, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]],
  [["name-heft"], [1, 3, 10, 2, 4, 5, 6, 7, 8, 9, 11, 12]],
  [["name-grade"], [3, 4, 1, 10, 2, 5, 6, 7, 8, 9, 11, 12]],
  [["hardness-weight"], [2, 3, 4, 7, 8, 9, 11, 12, 1, 5, 10, 6]],
  [
    ["-name-grade", "name-kin", "-hardness-weight", "-material"],
    [10, 1, 4, 3, 5, 2, 7, 8, 9, 11, 12, 6],
  ],
  [["name-kin"], [10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]],
  [
    ["initial-weight", "-name-weight", "-rank"],
    [1, 7, 2, 8, 3, 10, 12, 6, 5, 4, 9, 11],
  ],
];

/** A filter keeping ranks from 2 to 10. */
const MIDDLE = {
  condition: { field: "rank", operator: "between", values: ["2", "10"] },
} as const;

/** A filter keeping no record. */
const NOTHING = {
  condition: { field: "rank", operator: "is", values: ["99"] },
} as const;

/** A query, the total it reports and the ids of its page. */
const PAGED: readonly (readonly [
  string,
  Partial<QuerySqlPaginationQuery>,
  number,
  readonly (null | number)[],
])[] = [
  [
    "a filter and an opened path",
    {
      filter: MIDDLE,
      paths: [[{ field: "color", value: "green" }]],
      sorting: sortingOf("-rank"),
    },
    3,
    [4, 3, 2],
  ],
  [
    "an opened column's records with no value",
    { paths: [[{ field: "rank", value: "other" }]] },
    2,
    [9, 11],
  ],
  [
    "a property's filter, path and order",
    {
      filter: {
        condition: {
          field: "color-weight",
          operator: "at-least",
          values: ["7"],
        },
      },
      paths: [[{ field: "material-weight", value: "5" }]],
      sorting: sortingOf("-name-weight", "-rank"),
    },
    4,
    [3, 1, 10, 2],
  ],
  ["a page past the end", { page: { limit: 5, offset: 20 } }, 12, [null]],
  [
    "a filter keeping nothing",
    { filter: NOTHING, sorting: sortingOf("material") },
    0,
    [null],
  ],
];

/** Columns: a sort key, the id, a subquery and a binding. */
const EXTRA: NonNullable<QuerySqlPaginationQuery["columns"]> = {
  place: () => `n."rank"`,
  record: () => `n."id"`,
  tags: (binder) => {
    const tagged = binder.with(`select 1 as "one"`);

    return `(select count(*) + max(${tagged}."one") from ${tagged})`;
  },
  twice: (binder) => `n."rank" * ${binder.bind("2", "bigint")}`,
};

/** A project's paging by position, counting the records in its own step. */
function standInPaging({
  binder,
  keys,
  limit,
  offset,
  source,
}: QuerySqlPagingRequest): {
  clauses: string[];
  total: string;
} {
  const order = keys
    .map(({ direction, name }) => `${name} ${direction} nulls last`)
    .join(", ");
  const from = binder.bind(offset, "bigint");
  const to = `${from} + ${binder.bind(limit, "bigint")}`;

  return {
    clauses: [
      `"counted" as (select count(*) as "rows" from ${source})`,
      `"placed" as (select "id", row_number() over (order by ${order}) as "position" from ${source})`,
      `"pagination" as (select "id", "position" from "placed" where "position" > ${from} and "position" <= ${to})`,
    ],
    total: `(select "rows" from "counted")`,
  };
}

describe(QuerySqlPaginationService, () => {
  let service: QuerySqlPaginationService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      QuerySqlPaginationService,
      {
        providers: [
          QuerySqlEntityService,
          QuerySqlFilteringService,
          QuerySqlPropertiesService,
          QuerySqlSelectingService,
          QuerySqlSortingService,
        ],
      },
    ));
  });

  // 🧪 Tests

  describe("compilePage", () => {
    let fixture: QuerySqlFixture;

    /** A page's total and ids, each row's id a number. */
    const pageOf = async (
      map: QuerySqlMap,
      query: Partial<QuerySqlPaginationQuery>,
    ): Promise<{ ids: (null | number)[]; totals: number[] }> => {
      const binder = new QuerySqlBinder();
      const { sort, sql } = await service.compilePage(
        { page: PAGE, ...query },
        map,
        binder,
      );
      const rows = await fixture.select<Row>(sql, sort, binder.parameters);

      return {
        ids: rows.map(({ id }) => (id === null ? null : Number(id))),
        totals: [...new Set(rows.map(({ total }) => total))],
      };
    };

    beforeAll(async () => {
      fixture = await startQuerySqlFixture();
    });

    afterAll(async () => {
      await fixture.stop();
    });

    describe.each(QUERY_SQL_ENGINES)("on %s", (engine) => {
      const map = querySqlFixtureMap(engine);

      it.each(SORTED)("sorts by %j, no value last", async (fields, ids) => {
        expect.hasAssertions();

        await expect(
          pageOf(map, { sorting: sortingOf(...fields) }),
        ).resolves.toStrictEqual({
          ids,
          totals: [12],
        });
      });

      it.each(
        SORTED.flatMap(([fields, ids]) =>
          [1, 5].map((limit) => [fields, limit, ids] as const),
        ),
      )(
        "walks %j in pages of %i without a repeat or a skip",
        async (fields, limit, ids) => {
          expect.hasAssertions();

          const walked: (null | number)[] = [];
          for (let offset = 0; offset < ids.length; offset += limit) {
            const page = await pageOf(map, {
              page: { limit, offset },
              sorting: sortingOf(...fields),
            });

            expect(page.totals).toStrictEqual([12]);

            walked.push(...page.ids);
          }

          expect(walked).toStrictEqual(ids);
          expect(new Set(walked).size).toBe(QUERY_SQL_IDS.length);
        },
      );

      it.each(PAGED)("pages %s", async (_name, query, total, ids) => {
        expect.hasAssertions();

        await expect(pageOf(map, query)).resolves.toStrictEqual({
          ids,
          totals: [total],
        });
      });

      it.each([
        ["offset paging", map, {}],
        ["a project's own paging", { ...map, paging: standInPaging }, {}],
        [
          "a property's order, showing properties",
          map,
          {
            properties: ["name-years", "name-full-title"],
            sorting: sortingOf("-name-full-title"),
          },
        ],
      ])(
        "pages several paths as each alone by %s",
        async (_name, paged, asked) => {
          expect.hasAssertions();

          const query = {
            columns: EXTRA,
            filter: MIDDLE,
            page: { limit: 2, offset: 1 },
            sorting: sortingOf("-rank"),
            ...asked,
          };
          const paths = [
            [{ field: "color", value: "green" }],
            // Shares records with the first, and holds none at all.
            [{ field: "material", value: "wood" }],
            [{ field: "rank", value: "12" }],
          ];
          const read = async (
            opened: typeof paths,
          ): Promise<Record<string, unknown>[]> => {
            const binder = new QuerySqlBinder();
            const { sort, sql } = await service.compilePage(
              { ...query, paths: opened },
              paged,
              binder,
            );

            return fixture.select(sql, sort, binder.parameters);
          };
          const alone = await Promise.all(
            paths.map(async (path, at) => {
              const rows = await read([path]);

              return rows.map((row) => ({ ...row, path: at }));
            }),
          );

          await expect(read(paths)).resolves.toStrictEqual(alone.flat());
        },
      );

      it("breaks ties by the map's own terms", async () => {
        expect.hasAssertions();

        const tied: QuerySqlMap = { ...map, ties: [`n."rank"`, `n."id"`] };

        await expect(pageOf(tied, {})).resolves.toStrictEqual({
          ids: [1, 2, 8, 3, 4, 5, 6, 7, 10, 12, 9, 11],
          totals: [12],
        });
      });

      it("sorts by a project's key that binds a value", async () => {
        expect.hasAssertions();

        const own: QuerySqlMap = {
          ...map,
          read: () => ({
            filter: keepAll,
            kind: "custom",
            sortKey: (binder) =>
              `case when n."name" = ${binder.bind("beta", "text")} then 0 end`,
          }),
        };

        await expect(
          pageOf(own, { sorting: sortingOf("favorite") }),
        ).resolves.toStrictEqual({
          ids: [3, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12],
          totals: [12],
        });
      });

      it.each([
        [["-rank"], { limit: 4, offset: 2 }, [7, 6, 5, 4]],
        [["color", "-rank"], { limit: 3, offset: 3 }, [2, 11, 10]],
        [["name"], { limit: 2, offset: 20 }, [null]],
      ])(
        "pages %j through a project's own paging",
        async (fields, page, ids) => {
          expect.hasAssertions();

          const paged: QuerySqlMap = { ...map, paging: standInPaging };

          await expect(
            pageOf(paged, { page, sorting: sortingOf(...fields) }),
          ).resolves.toStrictEqual({ ids, totals: [12] });
        },
      );

      it.each([
        ["offset", map],
        ["a project's own", { ...map, paging: standInPaging }],
      ])(
        "returns columns beside each id by %s paging",
        async (_name, paged) => {
          expect.hasAssertions();

          const binder = new QuerySqlBinder();
          const { sort, sql } = await service.compilePage(
            {
              columns: EXTRA,
              page: { limit: 3, offset: 0 },
              sorting: sortingOf("-rank"),
            },
            paged,
            binder,
          );
          const rows = await fixture.select<Record<string, unknown>>(
            sql,
            sort,
            binder.parameters,
          );

          expect(
            rows.map((row) =>
              Object.fromEntries(
                Object.entries(row).map(([key, value]) => [key, Number(value)]),
              ),
            ),
          ).toStrictEqual(
            [12, 10, 7].map((id) => ({
              id,
              path: 0,
              place: id,
              record: id,
              tags: 2,
              total: 12,
              twice: id * 2,
            })),
          );
        },
      );

      it.each([
        ["alone", {}, [3, 4]],
        [
          "beside its own columns, under a property's order",
          {
            columns: { place: () => `n."rank"` },
            sorting: sortingOf("-name-full-title"),
          },
          [3, 10],
        ],
      ])("shows properties %s", async (_name, query, ids) => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();
        const { sort, sql } = await service.compilePage(
          {
            page: { limit: 2, offset: ids[1] === 4 ? 2 : 0 },
            properties: ["name-years", "score-weight", "name-full-title"],
            ...query,
          },
          map,
          binder,
        );
        const shown = new Map([
          [3, { title: ["beta"], years: [] }],
          [4, { title: ["Apostrophe"], years: ["", "3"] }],
          [10, { title: ["Other"], years: ["4", ""] }],
        ]);

        await expect(
          fixture.select(sql, sort, binder.parameters),
        ).resolves.toStrictEqual(
          ids.map((id) => ({
            id: String(id),
            path: 0,
            total: 12,
            ...("columns" in query && { place: String(id) }),
            "name-full-title": shown.get(id)?.title,
            "name-years": shown.get(id)?.years,
            "score-weight": null,
          })),
        );
      });

      it("shows a double's property, and null past the end", async () => {
        expect.hasAssertions();

        const rows: object[] = [];
        for (const offset of [11, 20]) {
          const binder = new QuerySqlBinder();
          const { sort, sql } = await service.compilePage(
            { page: { limit: 1, offset }, properties: ["score-weight"] },
            map,
            binder,
          );
          rows.push(...(await fixture.select(sql, sort, binder.parameters)));
        }

        expect(rows).toStrictEqual([
          { id: "12", path: 0, "score-weight": ["1"], total: 12 },
          { id: null, path: 0, "score-weight": null, total: 12 },
        ]);
      });

      it("returns null columns on the row past the end", async () => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();
        const { sort, sql } = await service.compilePage(
          { columns: EXTRA, page: { limit: 3, offset: 20 } },
          map,
          binder,
        );

        await expect(
          fixture.select(sql, sort, binder.parameters),
        ).resolves.toStrictEqual([
          {
            id: null,
            path: 0,
            place: null,
            record: null,
            tags: null,
            total: 12,
            twice: null,
          },
        ]);
      });
    });
  });
});
