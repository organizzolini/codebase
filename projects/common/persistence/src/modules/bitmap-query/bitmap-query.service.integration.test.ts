import { getDataSourceToken } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  ROARINGBITMAP_DOCKERFILE,
  startPostgresContainer,
} from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { postgresDataSourceOptions } from "../postgresql/modules/postgresql-connection/postgresql-connection.utilities";

import {
  BitmapIdentifierError,
  UnknownSlugError,
} from "./bitmap-query.constants";
import { BitmapQueryService } from "./bitmap-query.service";

import type {
  BitmapMeasure,
  BitmapQuery,
  BitmapTables,
  FilterNode,
  FilterReference,
} from "./bitmap-query.types";
import type { StartedPostgresContainer } from "@codebase/persistence/testing";

// 🧪 Tests

/** Starting Postgres takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const TABLES: BitmapTables = {
  filters: {
    bitmap: "numbers",
    count: "count",
    group: "group_id",
    slug: "slug",
    table: "filters",
  },
  groups: { id: "id", slug: "slug", table: "groups" },
  members: { key: "key", table: "items" },
};

const KEYS = Array.from({ length: 20 }, (_, index) => index + 1);
const sizeOf = (key: number): number => (key * 7) % 23;
const PAGE = { limit: 100, offset: 0 };

const even: FilterReference = { group: "parity", slug: "even" };
const odd: FilterReference = { group: "parity", slug: "odd" };
const small: FilterReference = { group: "span", slug: "small" };
const big: FilterReference = { group: "span", slug: "big" };
const none: FilterReference = { group: "span", slug: "none" };
const w3: FilterReference = { group: "weight", slug: "w3" };
const w7: FilterReference = { group: "weight", slug: "w7" };
const w9: FilterReference = { group: "weight", slug: "w9" };

const leaf = (filter: FilterReference): FilterNode => ({ filter });

describe(BitmapQueryService, () => {
  let container: StartedPostgresContainer;
  let dataSource: DataSource;
  let service: BitmapQueryService;

  const insertFilter = async (
    group: string,
    slug: string,
    keys: number[],
    stored = keys.length,
  ): Promise<void> => {
    await dataSource.query(
      `insert into filters (group_id, slug, count, numbers)
       select id, $2, $4, rb_build($3::int[]) from groups where slug = $1`,
      [group, slug, keys, stored],
    );
  };

  const keysOf = async (
    filter: FilterNode | undefined,
    sort = {},
    page = PAGE,
  ): Promise<{ keys: number[]; total: number }> => {
    const { members, total } = await service.members(
      TABLES,
      { ...(filter === undefined ? {} : { filter }), levels: [], sort: {} },
      { page, path: [], sort },
    );

    return { keys: members.map(Number), total };
  };

  const query = (overrides: Partial<BitmapQuery> = {}): BitmapQuery => ({
    levels: ["parity", "span"],
    sort: {},
    ...overrides,
  });

  beforeAll(async () => {
    container = await startPostgresContainer({
      dockerfile: ROARINGBITMAP_DOCKERFILE,
      extensions: ["roaringbitmap"],
      migrations: [],
      project: "fixture",
    });
    dataSource = new DataSource({
      ...postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [],
      }),
    });
    await dataSource.initialize();
    await dataSource.query(
      `create table items (key integer primary key, size integer not null)`,
    );
    await dataSource.query(
      `create table big_items (key bigint primary key, size integer not null)`,
    );
    await dataSource.query(
      `insert into big_items (key, size) select k, (k * 7) % 23 from unnest($1::int[]) as k`,
      [KEYS],
    );
    await dataSource.query(
      `create table groups (id serial primary key, slug text not null unique)`,
    );
    await dataSource.query(
      `create table filters (
         id serial primary key,
         group_id integer not null references groups (id),
         slug text not null,
         count bigint not null,
         numbers roaringbitmap not null,
         unique (group_id, slug)
       )`,
    );
    await dataSource.query(
      `insert into items (key, size) select k, (k * 7) % 23 from unnest($1::int[]) as k`,
      [KEYS],
    );
    await dataSource.query(
      `insert into groups (slug) values ('parity'), ('span'), ('weight'), ('stale'), ('phantom')`,
    );
    await insertFilter(
      "parity",
      "even",
      KEYS.filter((key) => key % 2 === 0),
    );
    await insertFilter(
      "parity",
      "odd",
      KEYS.filter((key) => key % 2 === 1),
    );
    await insertFilter(
      "span",
      "small",
      KEYS.filter((key) => key <= 10),
    );
    await insertFilter(
      "span",
      "big",
      KEYS.filter((key) => key > 10),
    );
    await insertFilter("span", "none", []);
    await insertFilter("weight", "w3", [1, 2, 3]);
    await insertFilter("weight", "w7", [1, 2, 3, 4, 5, 6, 7]);
    await insertFilter("weight", "w9", [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    await insertFilter("stale", "inflated", [1, 2], 99);
    await insertFilter("stale", "exact", [1, 2, 3]);
    await insertFilter("phantom", "ghost", [], 5);
    const { instance } = await buildTestingModule(BitmapQueryService, {
      providers: [{ provide: getDataSourceToken(), useValue: dataSource }],
    });
    service = instance;
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await dataSource.destroy();
    await container.stop();
  });

  describe("the filter tree", () => {
    it("aNDs leaves", async () => {
      const { keys, total } = await keysOf({ and: [leaf(even), leaf(small)] });

      expect(keys).toStrictEqual([2, 4, 6, 8, 10]);
      expect(total).toBe(5);
    });

    it("oRs leaves", async () => {
      const { keys } = await keysOf({ or: [leaf(even), leaf(big)] });

      expect(keys).toStrictEqual([
        2, 4, 6, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      ]);
    });

    it("takes NOT against all members, not against a filter", async () => {
      const { keys, total } = await keysOf({ not: leaf(none) });

      expect(keys).toStrictEqual(KEYS);
      expect(total).toBe(20);
    });

    it("takes a NOT inside an OR", async () => {
      const { keys } = await keysOf({
        or: [{ not: leaf(even) }, leaf(small)],
      });

      expect(keys).toStrictEqual([
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19,
      ]);
    });

    it("matches a range leaf against the column, start inclusive and end exclusive", async () => {
      const { keys } = await keysOf({
        range: { column: "size", end: 15, start: 5 },
      });

      expect(keys).toStrictEqual(
        KEYS.filter((key) => sizeOf(key) >= 5 && sizeOf(key) < 15),
      );
    });

    it("leaves a missing range bound open", async () => {
      const { keys } = await keysOf({ range: { column: "size", start: 15 } });

      expect(keys).toStrictEqual(KEYS.filter((key) => sizeOf(key) >= 15));
    });
  });

  describe("fractional range bounds", () => {
    beforeAll(async () => {
      await dataSource.query(
        `create table mixed_items (key integer primary key, size bigint not null, small smallint not null, ratio double precision not null)`,
      );
      await dataSource.query(
        `insert into mixed_items select k, (k * 7) % 23, (k * 7) % 23, ((k * 7) % 23) / 2.0 from unnest($1::int[]) as k`,
        [KEYS],
      );
    });

    it.each([
      { column: "size", valueOf: sizeOf },
      { column: "small", valueOf: sizeOf },
      { column: "ratio", valueOf: (key: number) => sizeOf(key) / 2 },
    ])(
      "keeps [start, end) against the $column column",
      async ({ column, valueOf }) => {
        for (const [start, end] of [
          [1.5, 6.5],
          [2, 6.5],
          [1.5, 7],
          [-0.5, 0.5],
          // Past every integer type, and past smallint alone.
          [-1e300, 1e300],
          [-99_999, 99_999],
        ] as const) {
          const { members } = await service.members(
            { ...TABLES, members: { key: "key", table: "mixed_items" } },
            query({
              filter: { range: { column, end, start } },
              levels: [],
            }),
            { page: PAGE, path: [] },
          );

          expect(members.map(Number)).toStrictEqual(
            KEYS.filter((key) => valueOf(key) >= start && valueOf(key) < end),
          );
        }
      },
    );
  });

  describe("level", () => {
    it("lists the stored counts when nothing restricts it, biggest first", async () => {
      const level = await service.level(
        TABLES,
        query({ sort: { descending: true } }),
        { page: PAGE, path: [] },
      );

      expect(level).toStrictEqual({
        headings: [
          { count: 10, filter: even, measures: {} },
          { count: 10, filter: odd, measures: {} },
        ],
        total: 2,
      });
    });

    it("orders headings by their stored count in both directions", async () => {
      const levels = ["weight"];
      const slugs = async (descending: boolean): Promise<string[]> => {
        const { headings } = await service.level(
          TABLES,
          query({ levels, sort: { descending } }),
          { page: PAGE, path: [] },
        );

        return headings.map(({ filter }) => filter.slug);
      };

      await expect(slugs(false)).resolves.toStrictEqual(["w3", "w7", "w9"]);
      await expect(slugs(true)).resolves.toStrictEqual(["w9", "w7", "w3"]);
    });

    it("returns the stored count, not the bitmap's cardinality, when nothing restricts the level", async () => {
      const level = await service.level(TABLES, query({ levels: ["stale"] }), {
        page: PAGE,
        path: [],
      });

      expect(level.headings.map(({ count }) => count)).toStrictEqual([3, 99]);
    });

    it("counts the bitmap's cardinality once a filter restricts the level", async () => {
      const level = await service.level(
        TABLES,
        query({ filter: { not: leaf(none) }, levels: ["stale"] }),
        { page: PAGE, path: [] },
      );

      expect(level.headings.map(({ count }) => count)).toStrictEqual([2, 3]);
    });

    it("intersects the query with each heading", async () => {
      const level = await service.level(
        TABLES,
        query({ filter: leaf(small) }),
        { page: PAGE, path: [] },
      );

      expect(level.headings.map(({ count }) => count)).toStrictEqual([5, 5]);
    });

    it("intersects the query and every filter on a path two levels deep", async () => {
      const level = await service.level(
        TABLES,
        query({
          filter: { range: { column: "size", start: 5 } },
          levels: ["parity", "span", "weight"],
        }),
        { page: PAGE, path: [odd, small] },
      );

      const selected = KEYS.filter(
        (key) => sizeOf(key) >= 5 && key % 2 === 1 && key <= 10,
      );

      expect(level.headings).toStrictEqual([
        {
          count: selected.filter((key) => key <= 3).length,
          filter: w3,
          measures: {},
        },
        {
          count: selected.filter((key) => key <= 7).length,
          filter: w7,
          measures: {},
        },
        { count: selected.length, filter: w9, measures: {} },
      ]);
    });

    it("drops empty headings", async () => {
      const level = await service.level(TABLES, query({ levels: ["span"] }), {
        page: PAGE,
        path: [],
      });

      expect(level.headings.map(({ filter }) => filter.slug)).toStrictEqual([
        "big",
        "small",
      ]);
      expect(level.total).toBe(2);
    });

    it("holds and totals only the chosen headings", async () => {
      const level = await service.level(
        TABLES,
        query({ chosenHeadings: [w3, w9], levels: ["weight"] }),
        { page: PAGE, path: [] },
      );

      expect(level).toStrictEqual({
        headings: [
          { count: 3, filter: w3, measures: {} },
          { count: 9, filter: w9, measures: {} },
        ],
        total: 2,
      });
    });

    it("sorts by a filters column and pages", async () => {
      const level = await service.level(
        TABLES,
        query({ sort: { column: "slug", descending: true } }),
        { page: { limit: 1, offset: 0 }, path: [] },
      );

      expect(level).toStrictEqual({
        headings: [{ count: 10, filter: odd, measures: {} }],
        total: 2,
      });
    });

    it("orders headings by the query's order columns, not their tied counts, then slug", async () => {
      const ordered = await service.level(
        TABLES,
        query({ levels: ["span"], order: ["id"] }),
        { page: { limit: 10, offset: 0 }, path: [] },
      );
      const tied = await service.level(TABLES, query({ levels: ["span"] }), {
        page: { limit: 10, offset: 0 },
        path: [],
      });

      expect(ordered.headings.map(({ filter }) => filter.slug)).toStrictEqual([
        "small",
        "big",
      ]);
      expect(tied.headings.map(({ filter }) => filter.slug)).toStrictEqual([
        "big",
        "small",
      ]);
    });

    it("orders headings their order columns leave null by the row each ranks", async () => {
      await dataSource.query(
        `create table marks (id integer primary key, rank smallint not null)`,
      );
      await dataSource.query(`insert into marks values (1, 2), (2, 1)`);
      await dataSource.query(
        `alter table filters add column mark_id integer, add column pin integer`,
      );
      await dataSource.query(
        `update filters set mark_id = case slug when 'even' then 1 when 'odd' then 2 end`,
      );
      const slugs = async (): Promise<string[]> => {
        const { headings } = await service.level(
          {
            ...TABLES,
            ranks: {
              id: "id",
              rank: "rank",
              reference: "mark_id",
              table: "marks",
            },
          },
          query({ order: ["pin"] }),
          { page: PAGE, path: [] },
        );

        return headings.map(({ filter }) => filter.slug);
      };

      await expect(slugs()).resolves.toStrictEqual(["odd", "even"]);

      await dataSource.query(
        `update filters set pin = case slug when 'even' then 1 when 'odd' then 2 end`,
      );

      await expect(slugs()).resolves.toStrictEqual(["even", "odd"]);
    });

    it("answers an empty result with no headings and a zero total", async () => {
      const level = await service.level(
        TABLES,
        query({ filter: { and: [leaf(even), leaf(odd)] } }),
        { page: PAGE, path: [] },
      );

      expect(level).toStrictEqual({ headings: [], total: 0 });
    });

    it("answers a page past the end with no headings and the true total", async () => {
      const level = await service.level(TABLES, query(), {
        page: { limit: 10, offset: 50 },
        path: [],
      });

      expect(level).toStrictEqual({ headings: [], total: 2 });
    });

    it("answers no headings below the deepest level", async () => {
      const level = await service.level(TABLES, query({ levels: [] }), {
        page: PAGE,
        path: [],
      });

      expect(level).toStrictEqual({ headings: [], total: 0 });
    });
  });

  describe("members", () => {
    it("pages in key order", async () => {
      const { keys, total } = await keysOf(
        undefined,
        {},
        { limit: 3, offset: 3 },
      );

      expect(keys).toStrictEqual([4, 5, 6]);
      expect(total).toBe(20);
    });

    it("pages in descending key order from the top", async () => {
      const { keys } = await keysOf(
        undefined,
        { descending: true },
        { limit: 3, offset: 3 },
      );

      expect(keys).toStrictEqual([17, 16, 15]);
    });

    it("pages a restricted key order in descending order", async () => {
      const { keys, total } = await keysOf(
        leaf(even),
        { descending: true },
        { limit: 3, offset: 2 },
      );

      expect(keys).toStrictEqual([16, 14, 12]);
      expect(total).toBe(10);
    });

    it("pages in field order through the index scan, key breaking ties", async () => {
      const expected = KEYS.toSorted((a, b) => sizeOf(a) - sizeOf(b) || a - b);
      const { keys, total } = await keysOf(
        undefined,
        { column: "size" },
        { limit: 4, offset: 2 },
      );

      expect(keys).toStrictEqual(expected.slice(2, 6));
      expect(total).toBe(20);
    });

    it("scans only the members the bitmap contains", async () => {
      const { keys } = await keysOf(leaf(even), {
        column: "size",
        descending: true,
      });

      expect(keys).toStrictEqual(
        KEYS.filter((key) => key % 2 === 0).toSorted(
          (a, b) => sizeOf(b) - sizeOf(a) || a - b,
        ),
      );
    });

    it("applies the path as well as the query", async () => {
      const { members } = await service.members(
        TABLES,
        query({ filter: leaf(small) }),
        { page: PAGE, path: [even] },
      );

      expect(members).toStrictEqual([2n, 4n, 6n, 8n, 10n]);
    });

    it("answers an empty result with no members and a zero total", async () => {
      await expect(
        keysOf({ and: [leaf(even), leaf(odd)] }),
      ).resolves.toStrictEqual({
        keys: [],
        total: 0,
      });
    });

    it.each([{}, { column: "size" }])(
      "answers a page past the end with no members and the true total (%j)",
      async (sort) => {
        const { members, total } = await service.members(TABLES, query(), {
          page: { limit: 5, offset: 100 },
          path: [],
          sort,
        });

        expect(members).toStrictEqual([]);
        expect(total).toBe(20);
      },
    );
  });

  describe("a bigint member key", () => {
    const bigTables: BitmapTables = {
      ...TABLES,
      members: { key: "key", table: "big_items" },
    };

    it("casts the key, so NOT, ranges and field order work", async () => {
      const { members, total } = await service.members(
        bigTables,
        query({
          filter: {
            and: [{ not: leaf(even) }, { range: { column: "size", start: 5 } }],
          },
        }),
        { page: PAGE, path: [], sort: { column: "size" } },
      );
      const expected = KEYS.filter(
        (key) => key % 2 === 1 && sizeOf(key) >= 5,
      ).toSorted((a, b) => sizeOf(a) - sizeOf(b) || a - b);

      expect(members.map(Number)).toStrictEqual(expected);
      expect(total).toBe(expected.length);
    });

    it("pages an unrestricted table scan and a restricted key order", async () => {
      const unrestricted = await service.members(bigTables, query(), {
        page: { limit: 3, offset: 0 },
        path: [],
      });
      const restricted = await service.members(
        bigTables,
        query({ filter: leaf(even) }),
        { page: { limit: 3, offset: 0 }, path: [] },
      );

      expect(unrestricted.members).toStrictEqual([1n, 2n, 3n]);
      expect(restricted.members).toStrictEqual([2n, 4n, 6n]);
    });
  });

  describe("measures", () => {
    const measures: BitmapMeasure[] = [
      { aggregate: "count", name: "total" },
      { aggregate: "max", column: "size", name: "max_size" },
      { aggregate: "min", column: "size", name: "min_size" },
      { aggregate: "sum", column: "size", name: "size_sum" },
    ];
    const expected = (keys: number[]): Record<string, null | number> => ({
      max_size:
        keys.length === 0 ? null : Math.max(...keys.map((key) => sizeOf(key))),
      min_size:
        keys.length === 0 ? null : Math.min(...keys.map((key) => sizeOf(key))),
      size_sum:
        keys.length === 0
          ? null
          : keys.reduce((sum, key) => sum + sizeOf(key), 0),
      total: keys.length,
    });
    const measured = async (
      overrides: Partial<BitmapQuery>,
      path: FilterReference[] = [],
    ): Promise<Record<string, Record<string, null | number>>> => {
      const { headings } = await service.level(
        TABLES,
        query({ measures, ...overrides }),
        { page: PAGE, path },
      );

      return Object.fromEntries(
        headings.map(({ filter, measures: values }) => [filter.slug, values]),
      );
    };
    const evens = KEYS.filter((key) => key % 2 === 0);
    const odds = KEYS.filter((key) => key % 2 === 1);

    it("totals each heading's own numbers, so max, sum and count differ", async () => {
      const result = await measured({});

      expect(result).toStrictEqual({
        even: expected(evens),
        odd: expected(odds),
      });
      expect(
        new Set(Object.values(result).map(({ max_size }) => max_size)).size,
      ).toBe(2);
      expect(
        new Set(Object.values(result).map(({ size_sum }) => size_sum)).size,
      ).toBe(2);
    });

    it("totals over the query's restriction and the path", async () => {
      const result = await measured(
        {
          filter: { range: { column: "size", start: 5 } },
          levels: ["parity", "span"],
        },
        [even],
      );
      const kept = evens.filter((key) => sizeOf(key) >= 5);

      expect(result).toStrictEqual({
        big: expected(kept.filter((key) => key > 10)),
        small: expected(kept.filter((key) => key <= 10)),
      });
    });

    it("gives null sum, max and min and a zero count for an empty set", async () => {
      const result = await measured({ levels: ["phantom"] });

      expect(result).toStrictEqual({ ghost: expected([]) });
    });

    it("leaves measures empty when none were asked", async () => {
      const { headings } = await service.level(TABLES, query(), {
        page: PAGE,
        path: [],
      });

      expect(headings.map(({ measures: values }) => values)).toStrictEqual([
        {},
        {},
      ]);
    });

    it.each([
      ["a column", { aggregate: "sum", column: "size; drop", name: "x" }],
      ["a name", { aggregate: "count", name: "Bad Name" }],
    ] as const)(
      "rejects %s that is not an identifier",
      async (_what, measure) => {
        await expect(measured({ measures: [measure] })).rejects.toThrow(
          BitmapIdentifierError,
        );
      },
    );
  });

  describe("measure validation", () => {
    // Measures the type forbids, passed on as the type allows: custom() without a check types its input and validates nothing.
    const unchecked = z.custom<BitmapMeasure[]>();
    const rejecting = async (measures: unknown): Promise<unknown> =>
      service.level(TABLES, query({ measures: unchecked.parse(measures) }), {
        page: PAGE,
        path: [],
      });

    it.each([
      [
        "an aggregate that is not count, max, min or sum",
        [{ aggregate: "avg", name: "x" }],
        /avg/,
      ],
      [
        "the measure that lacks its column",
        [
          { aggregate: "max", column: "size", name: "fine" },
          { aggregate: "max", name: "unfinished" },
        ],
        /unfinished/,
      ],
      [
        "a measure name used twice",
        [
          { aggregate: "count", name: "twice" },
          { aggregate: "sum", column: "size", name: "twice" },
        ],
        /twice/,
      ],
    ])("rejects %s, naming it", async (_what, measures, message) => {
      await expect(rejecting(measures)).rejects.toThrow(BitmapIdentifierError);
      await expect(rejecting(measures)).rejects.toThrow(message);
    });
  });

  describe("unknown slugs", () => {
    it("throws for a filter in the tree", async () => {
      await expect(
        keysOf({ or: [leaf(even), leaf({ group: "parity", slug: "prime" })] }),
      ).rejects.toThrow(UnknownSlugError);
    });

    it("throws for a filter on the path", async () => {
      await expect(
        service.members(TABLES, query(), {
          page: PAGE,
          path: [{ group: "span", slug: "huge" }],
        }),
      ).rejects.toThrow(UnknownSlugError);
    });

    it("throws for a chosen heading", async () => {
      await expect(
        service.level(
          TABLES,
          query({ chosenHeadings: [{ group: "parity", slug: "prime" }] }),
          { page: PAGE, path: [] },
        ),
      ).rejects.toThrow(new UnknownSlugError("parity/prime"));
    });

    it("throws for a level whose group is unknown", async () => {
      await expect(
        service.level(TABLES, query({ levels: ["shade"] }), {
          page: PAGE,
          path: [],
        }),
      ).rejects.toThrow(new UnknownSlugError("shade"));
    });
  });
});
