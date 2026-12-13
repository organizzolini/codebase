import { getDataSourceToken } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  ROARINGBITMAP_DOCKERFILE,
  startPostgresContainer,
} from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { postgresDataSourceOptions } from "../postgresql/postgresql.utilities";

import { UnknownSlugError } from "./bitmap-query.constants";
import { BitmapQueryService } from "./bitmap-query.service";

import type {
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
      `insert into groups (slug) values ('parity'), ('span'), ('weight'), ('stale')`,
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

  describe("level", () => {
    it("lists the stored counts when nothing restricts it, biggest first", async () => {
      const level = await service.level(
        TABLES,
        query({ sort: { descending: true } }),
        { page: PAGE, path: [] },
      );

      expect(level).toStrictEqual({
        headings: [
          { count: 10, filter: even },
          { count: 10, filter: odd },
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
        { count: selected.filter((key) => key <= 3).length, filter: w3 },
        { count: selected.filter((key) => key <= 7).length, filter: w7 },
        { count: selected.length, filter: w9 },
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

    it("sorts by a filters column and pages", async () => {
      const level = await service.level(
        TABLES,
        query({ sort: { column: "slug", descending: true } }),
        { page: { limit: 1, offset: 0 }, path: [] },
      );

      expect(level).toStrictEqual({
        headings: [{ count: 10, filter: odd }],
        total: 2,
      });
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
