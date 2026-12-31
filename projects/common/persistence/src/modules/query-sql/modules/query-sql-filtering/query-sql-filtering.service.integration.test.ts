import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  QUERY_SQL_ENGINES,
  QUERY_SQL_IDS,
  querySqlFixtureMap,
  startQuerySqlFixture,
} from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QUERY_SQL_OTHER } from "../../query-sql.constants";
import { QuerySqlBinder } from "../../query-sql.entities";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";

import { QuerySqlFilteringService } from "./query-sql-filtering.service";

import type { QuerySqlFixture } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import type {
  QuerySqlMap,
  QuerySqlNode,
  QuerySqlOperator,
} from "../../query-sql.types";

// 🧩 Helpers

/** A filter of one condition. */
function where(
  field: string,
  operator: QuerySqlOperator,
  ...values: string[]
): QuerySqlNode {
  return { condition: { field, operator, values } };
}

const uuid = (id: number): string =>
  `00000000-0000-0000-0000-${String(id).padStart(12, "0")}`;

/** Filters and the ids each keeps; `not` keeps the rest. */
const CASES: readonly [string, QuerySqlNode, readonly number[]][] = [
  // Columns.
  ["text is any of two", where("name", "is", "alpha", "beta"), [1, 3]],
  ["text is a value holding a quote", where("name", "is", "O'Neil"), [4]],
  ["text is `other`, a plain word", where("name", "is", "other"), [10]],
  ["a number is", where("rank", "is", "2"), [2, 8]],
  ["a uuid is", where("key", "is", uuid(3)), [3]],
  ["a boolean is", where("active", "is", "true"), [1, 3, 5, 7]],
  ["a date is", where("born", "is", "2020-01-02"), [2, 8]],
  ["a time is", where("seen", "is", "2020-01-02 10:00:00+00"), [2, 8]],
  ["is all of one", where("rank", "all-of", "2"), [2, 8]],
  ["is all of two", where("rank", "all-of", "2", "3"), []],
  ["has any value", where("rank", "any"), [1, 2, 3, 4, 5, 6, 7, 8, 10, 12]],
  ["any but some", where("rank", "any", "2", "3"), [1, 4, 5, 6, 7, 10, 12]],
  ["between, ends included", where("rank", "between", "2", "4"), [2, 3, 4, 8]],
  ["between, no start", where("rank", "between", "", "2"), [1, 2, 8]],
  ["between, no end", where("rank", "between", "10", ""), [10, 12]],
  ["at least", where("rank", "at-least", "10"), [10, 12]],
  ["at most", where("rank", "at-most", "2"), [1, 2, 8]],
  ["more than", where("rank", "greater-than", "10"), [12]],
  ["less than", where("rank", "less-than", "2"), [1]],
  ["a fraction of a whole", where("rank", "at-least", "6.5"), [7, 10, 12]],
  [
    "past every whole",
    where("rank", "less-than", "1e30"),
    [1, 2, 3, 4, 5, 6, 7, 8, 10, 12],
  ],
  ["a double's range", where("score", "between", "2.5", "3.5"), [2, 3, 8]],
  ["a date's range", where("born", "less-than", "2020-01-03"), [1, 2, 8]],
  [
    "a time's range",
    where("seen", "at-least", "2020-01-10T00:00:00Z"),
    [10, 12],
  ],
  ["contains, any case", where("name", "contains", "ALPHA"), [1, 2]],
  ["contains a quote", where("name", "contains", "o'n"), [4]],
  ["contains a percent", where("name", "contains", "0% s"), [5]],
  ["contains an underscore", where("name", "contains", "r_s"), [6]],
  ["starts with", where("name", "starts-with", "alpha"), [1, 2]],
  ["starts with no wildcard", where("name", "starts-with", "a_"), []],
  ["is nothing", where("rank", "is"), []],
  [
    "between no bounds",
    where("rank", "between"),
    [1, 2, 3, 4, 5, 6, 7, 8, 10, 12],
  ],
  // Flags.
  [
    "a flag is any of two",
    where("color", "is", "green", "blue"),
    [2, 3, 4, 5, 11],
  ],
  ["a flag is all of", where("color", "all-of", "red", "green"), [2, 3]],
  ["a flag is other", where("color", "is", QUERY_SQL_OTHER), [6, 7, 8, 9, 12]],
  [
    "a flag or other",
    where("color", "is", "blue", "other"),
    [3, 5, 6, 7, 8, 9, 12],
  ],
  ["any flag", where("color", "any"), [1, 2, 3, 4, 5, 10, 11]],
  ["any flag but one", where("color", "any", "green"), [1, 5, 10]],
  // Links.
  [
    "a link holds any",
    where("material", "is", "oak", "metal"),
    [2, 3, 4, 5, 10],
  ],
  [
    "a link holds an implying id",
    where("material", "is", "wood"),
    [1, 2, 3, 5, 10],
  ],
  ["a link holds every", where("material", "all-of", "wood", "metal"), [3, 10]],
  ["a value with no id", where("material", "is", "cloth"), []],
  ["a link is other", where("material", "is", "other"), [6, 7, 8, 9, 11, 12]],
  [
    "a link or other",
    where("material", "is", "metal", "other"),
    [3, 4, 6, 7, 8, 9, 10, 11, 12],
  ],
  ["any link", where("material", "any"), [1, 2, 3, 4, 5, 10]],
  ["any link but one", where("material", "any", "metal"), [1, 2, 5]],
  // Numbers of a link: wood is 2, oak 4 and metal 7, but cloth has none.
  ["a link's number is", where("material", "is", "4", "9"), [2, 3, 5]],
  ["a link's number at least", where("material", "at-least", "7"), [3, 4, 10]],
  [
    "a link's number at most",
    where("material", "at-most", "2"),
    [1, 2, 3, 5, 10],
  ],
  [
    "a link's number more than",
    where("material", "greater-than", "4"),
    [3, 4, 10],
  ],
  ["a link's number less than", where("material", "less-than", "2"), []],
  [
    "a link's number between",
    where("material", "between", "3", "5"),
    [2, 3, 5],
  ],
  ["a link's number from", where("material", "between", "7", ""), [3, 4, 10]],
  // A number held by links, 0 where none is: 2 for tag 1 and 7.5 for tag 9.
  ["a linked number is", where("hardness", "is", "2"), [1, 5, 10]],
  [
    "a linked number is none",
    where("hardness", "is", "0"),
    [2, 3, 4, 7, 8, 9, 11, 12],
  ],
  ["a linked number is all of", where("hardness", "all-of", "2", "7.5"), []],
  [
    "a linked number at least",
    where("hardness", "at-least", "2"),
    [1, 5, 6, 10],
  ],
  [
    "a linked number at most",
    where("hardness", "at-most", "2"),
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12],
  ],
  [
    "any linked number",
    where("hardness", "any"),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  ],
  ["any linked number but one", where("hardness", "any", "0"), [1, 5, 6, 10]],
  // Custom.
  ["a project's own filter", where("initial", "is", "a"), [1, 2, 7, 8]],
  // Properties of one entity a record.
  ["a property is", where("name-weight", "is", "5"), [1, 3]],
  [
    "a property of a value named `other`",
    where("name-weight", "at-most", "2"),
    [10],
  ],
  [
    "a property of a value holding a quote",
    where("name-full-title", "is", "Apostrophe"),
    [4],
  ],
  [
    "a whole or broken double's property",
    where("score-weight", "any"),
    [2, 8, 12],
  ],
  [
    "a project's own key's property",
    where("initial-weight", "is", "4"),
    [1, 2, 7, 8],
  ],
  [
    "a property of the entity of a linked number",
    where("hardness-weight", "is", "3"),
    [1, 5, 10],
  ],
  [
    "a property that is a linked number",
    where("name-grade", "at-least", "3"),
    [1, 10],
  ],
  [
    "a linked number's property is none",
    where("name-grade", "is", "0"),
    [3, 4],
  ],
  // Properties of several entities a record.
  [
    "a flag's property contains",
    where("color-full-title", "contains", "RE"),
    [1, 2, 3, 4, 10, 11],
  ],
  [
    "a flag's property has any value",
    where("color-weight", "any"),
    [1, 2, 3, 10],
  ],
  [
    "a link's property, none for an entity named `other`",
    where("material-weight", "between", "5", "9"),
    [1, 2, 3, 5, 10],
  ],
  [
    "one of a link's entities is any but one",
    where("material-full-title", "any", 'Wood, "hard"'),
    [2, 3, 5],
  ],
  ["a property of flags", where("color-heft", "is", "heavy"), [1, 2, 3, 10]],
  [
    "a property of flags is other",
    where("color-heft", "is", "other"),
    [2, 3, 4, 5, 11],
  ],
  ["a property of links", where("color-kin", "is", "far"), [2, 3, 4, 11]],
  [
    "a property of links holds every",
    where("color-kin", "all-of", "near", "far"),
    [2, 3, 4, 11],
  ],
  ["a property of links is other", where("color-kin", "is", "other"), [3, 5]],
  [
    "a project's own property",
    where("color-years", "between", "3", "5"),
    [1, 2, 3, 10],
  ],
  [
    "two properties, each of any of a record's entities",
    {
      and: [
        where("color-full-title", "is", "Green"),
        where("color-weight", "is", "7"),
      ],
    },
    [2, 3],
  ],
  // Trees.
  [
    "or across attributes",
    { or: [where("color", "is", "blue"), where("rank", "is", "1")] },
    [1, 3, 5],
  ],
  [
    "or across values of links",
    { or: [where("material", "is", "oak"), where("material", "is", "metal")] },
    [2, 3, 4, 5, 10],
  ],
  [
    "and across attributes",
    { and: [where("color", "is", "red"), where("material", "is", "metal")] },
    [3, 10],
  ],
  [
    "a tree with null parts",
    { and: null, condition: null, not: null, or: [where("rank", "is", "1")] },
    [1],
  ],
];

describe(QuerySqlFilteringService, () => {
  let service: QuerySqlFilteringService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      QuerySqlFilteringService,
      {
        providers: [QuerySqlEntityService],
      },
    ));
  });

  // 🧪 Tests

  describe("compileFilter", () => {
    let fixture: QuerySqlFixture;

    beforeAll(async () => {
      fixture = await startQuerySqlFixture();
    });

    afterAll(async () => {
      await fixture.stop();
    });

    /** The ids the condition keeps. */
    async function kept(
      map: QuerySqlMap,
      condition: Promise<string>,
      binder: QuerySqlBinder,
    ): Promise<number[]> {
      const where = await condition;
      const joins = binder.joins(map.items.id);
      const { expressions } = binder;
      const tables =
        expressions.length === 0 ? "" : `with ${expressions.join(", ")} `;
      const rows = await fixture.select<{ id: string }>(
        `${tables}select n."id" as "id" from ${map.items.from}${joins} where ${where}`,
        [`"id"`],
        binder.parameters,
      );

      return rows.map(({ id }) => Number(id));
    }

    describe.each(QUERY_SQL_ENGINES)("on %s", (engine) => {
      const map = querySqlFixtureMap(engine);

      it.each(CASES)("keeps what %s", async (_name, node, ids) => {
        expect.hasAssertions();

        const plain = new QuerySqlBinder();
        const reversed = new QuerySqlBinder();

        await expect(
          kept(map, service.compileFilter(node, map, plain), plain),
        ).resolves.toStrictEqual(ids);
        await expect(
          kept(
            map,
            service.compileFilter({ not: node }, map, reversed),
            reversed,
          ),
        ).resolves.toStrictEqual(
          QUERY_SQL_IDS.filter((id) => !ids.includes(id)),
        );
      });

      it("answers more questions of links than a column has bits", async () => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();
        const storage = map.read("material");
        if (storage?.kind !== "link") throw new Error("Not a link.");
        // A bigint holds 62: value 3 takes the last bit of one, 2 the first of the next.
        for (let id = 100; id < 161; id += 1) {
          binder.holds(storage.table, [String(id)]);
        }
        const three = binder.holds(storage.table, ["3"]);
        const two = binder.holds(storage.table, ["2"]);
        const last = binder.holds(storage.table, ["2", "3"]);

        expect([three, two]).toStrictEqual([
          expect.stringContaining('"bits_0"'),
          expect.stringContaining('"bits_1"'),
        ]);

        await expect(
          kept(map, Promise.resolve(three), binder),
        ).resolves.toStrictEqual([3, 4, 10]);
        await expect(
          kept(map, Promise.resolve(last), binder),
        ).resolves.toStrictEqual([2, 3, 4, 5, 10]);
      });

      it.each([
        ["color-weight", "7", [1, 2, 3, 10]],
        ["hardness-weight", "3", [1, 5, 10]],
        ["material-weight", "5", [1, 2, 3, 5, 10]],
        ["name-weight", "2", [10]],
      ])(
        "answers 256 rules on %s in one read of its entities",
        async (field, last, ids) => {
          expect.hasAssertions();

          const binder = new QuerySqlBinder();
          // The one that matches comes last, in the last column of bits.
          const values = Array.from({ length: 255 }, (_, at) =>
            String(at + 1000),
          );
          const condition = await service.compileFilter(
            { or: [...values, last].map((value) => where(field, "is", value)) },
            map,
            binder,
          );
          const [attribute = ""] = field.split("-");

          await expect(
            kept(map, Promise.resolve(condition), binder),
          ).resolves.toStrictEqual(ids);
          expect(
            `${binder.joins(map.items.id)}${condition}`.split(
              `from "item_${attribute}`,
            ),
          ).toHaveLength(2);
        },
      );

      it("keeps nothing by a property when no linked value has an id", async () => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();
        const material = map.read("material");
        const unlinked: QuerySqlMap = {
          ...map,
          read: (slug) =>
            slug === "material" && material?.kind === "link"
              ? { ...material, idsOf: () => [] }
              : map.read(slug),
        };

        await expect(
          kept(
            unlinked,
            service.compileFilter(
              where("material-weight", "is", "5"),
              unlinked,
              binder,
            ),
            binder,
          ),
        ).resolves.toStrictEqual([]);
      });

      it("keeps everything without a filter", async () => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();

        await expect(
          kept(map, service.compileFilter(null, map, binder), binder),
        ).resolves.toStrictEqual(QUERY_SQL_IDS);
      });

      it.each([
        ["name", "other", [9]],
        ["rank", "other", [9, 11]],
        ["rank", "2", [2, 8]],
        ["color", "other", [6, 7, 8, 9, 12]],
        ["material", "oak", [2, 3, 5]],
        ["color-weight", "7", [1, 2, 3, 10]],
      ])("opens the heading %s/%s", async (field, value, ids) => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();

        await expect(
          kept(
            map,
            service.compileHeading({ field, value }, map, binder),
            binder,
          ),
        ).resolves.toStrictEqual(ids);
      });

      it.each([
        ["no filter or path", undefined, [], QUERY_SQL_IDS],
        ["a filter alone", where("rank", "is", "2"), [], [2, 8]],
        [
          "a path alone",
          null,
          [
            { field: "rank", value: "2" },
            { field: "material", value: "oak" },
          ],
          [2],
        ],
        [
          "an `or` filter and a path",
          { or: [where("rank", "is", "1"), where("rank", "is", "2")] },
          [{ field: "material", value: "oak" }],
          [2],
        ],
      ])("keeps what %s keeps", async (_name, filter, path, ids) => {
        expect.hasAssertions();

        const binder = new QuerySqlBinder();

        await expect(
          kept(
            map,
            service
              .compileKept({ filter, paths: [path] }, map, binder)
              .then(({ condition }) => condition),
            binder,
          ),
        ).resolves.toStrictEqual(ids);
      });
    });
  });
});
