import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import { QuerySqlPaginationService } from "./query-sql-pagination.service";

import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";

const PROVIDERS = [
  QuerySqlFilteringService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
];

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

describe(QuerySqlPaginationService, () => {
  let service: QuerySqlPaginationService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      QuerySqlPaginationService,
      {
        providers: PROVIDERS,
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlPaginationService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(QuerySqlPaginationService);
  });

  // 🧪 Tests

  describe("compilePage", () => {
    it.each([
      ["weight", "Unknown field weight."],
      ["words", "words cannot be sorted by."],
    ])("refuses to sort by %s", async (field, message) => {
      expect.hasAssertions();

      await expect(
        service.compilePage(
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

      const { sort, sql } = await service.compilePage(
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
        source: `"kept"`,
      });
      // A second copy of the id would cost a second scan of its column.
      expect(sql).not.toContain(`n."id" as "key_`);
      expect(sort).toStrictEqual([`p."path"`, `p."position"`, `p."id"`]);
    });

    it.each([undefined, {}])(
      "selects only the path, total and id for columns %j",
      async (columns) => {
        expect.hasAssertions();

        const { sql } = await service.compilePage(
          { columns, page: { limit: 2, offset: 4 } },
          pageMap(),
          new QuerySqlBinder(),
        );

        expect(sql)
          .toBe(`with "sorting" as (select 0 as "path", n."id" as "id" from "item_source" as n where true and true)
select p."path", p."total", p."id"
from ((with "kept" as (select * from "sorting" where "path" = 0), "pagination" as (select "id", row_number() over (order by "id" asc nulls last) as "position" from (select * from "kept" order by "id" asc nulls last limit $1::text::bigint offset $2::text::bigint) as s) select 0 as "path", t."total", n."id", n."position" from (select (select count(*) from "kept")::integer as "total") as t left join "pagination" as n on true)) as p`);
      },
    );

    it("computes a column once when it is also a sort key", async () => {
      expect.hasAssertions();

      const { sql } = await service.compilePage(
        {
          columns: { place: () => `n."rank"`, record: () => `n."id"` },
          page: { limit: 1, offset: 0 },
          sorting: [{ field: "rank", order: "ascending" }],
        },
        pageMap(),
        new QuerySqlBinder(),
      );

      expect(sql.split(`n."rank"`)).toHaveLength(2);
      expect(sql).toContain(
        `select p."path", p."total", p."id", s."key_1" as "place", s."id" as "record"\n`,
      );
      expect(sql).toContain(
        `left join "sorting" as s on s."id" = p."id" and s."path" = p."path"`,
      );
    });

    it("builds columns after the filter, ahead of their expressions", async () => {
      expect.hasAssertions();

      const map: QuerySqlMap = {
        ...pageMap(),
        read: () => ({
          filter: async (_condition, binder) => {
            const scored = await Promise.resolve(binder.with("select 1"));

            return `exists (select 1 from ${scored})`;
          },
          kind: "custom",
        }),
      };

      const { sql } = await service.compilePage(
        {
          columns: {
            best: (binder) => `(select max(1) from ${binder.with("select 2")})`,
          },
          filter: { condition: { field: "name", operator: "is", values: [] } },
          page: { limit: 1, offset: 0 },
        },
        map,
        new QuerySqlBinder(),
      );

      expect(sql).toContain(
        `with "common_1" as (select 1),\n"common_2" as (select 2),\n"sorting"`,
      );
      expect(sql).toContain(`(select max(1) from "common_2") as "column_1"`);
      expect(sql).toContain(`s."column_1" as "best"`);
    });
  });
});
