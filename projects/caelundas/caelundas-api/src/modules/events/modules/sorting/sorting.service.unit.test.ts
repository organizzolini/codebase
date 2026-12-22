import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { TagsService } from "../../../tags/tags.service";
import { SortDirection, SortKey } from "../../events.entities";

import { RESERVED_METRIC_SLUGS } from "./sorting.constants";
import { SortingService } from "./sorting.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { SortLevel, SortOrder } from "./sorting.types";

const SIGN: TagSpec = {
  children: [
    {
      children: [
        { id: "element", name: "Element", rank: 1 },
        { id: "polarity", name: "Polarity", rank: 2 },
      ],
      id: "zodiac",
      name: "Zodiac",
      rank: 1,
    },
  ],
  id: "sign",
  name: "Sign",
  rank: 1,
};
const HIDDEN: TagSpec = {
  flags: { isSortable: false },
  id: "0199b1a0-0000-7000-8000-000000000099",
  key: "hidden",
  name: "Hidden",
  rank: 2,
};
const FACETS = [
  {
    id: "planet",
    name: "Planet",
    slug: "planet",
    values: [
      { id: "mars", path: "mars" },
      { id: "venus", path: "venus" },
    ],
  },
] as unknown as EventFacetEntity[];

/** An ascending sort level. */
function asc(key: SortLevel["key"], tagId?: string): SortLevel {
  return { direction: "asc", key, tag: tagId };
}

/** The service under test, with the real tag service beside it. */
async function create(): Promise<{
  service: SortingService;
  tags: TagsService;
}> {
  const { instance, module } = await buildTestingModule(SortingService, {
    providers: [...TAGS_PROVIDERS],
  });

  return { service: instance, tags: module.get(TagsService) };
}

/** A descending sort level. */
function desc(key: SortLevel["key"], tagId?: string): SortLevel {
  return { direction: "desc", key, tag: tagId };
}

/** A group with its label as its heading, measuring nothing but `fields`. */
function node(label: string, fields: Partial<GroupNode>): GroupNode {
  return {
    count: 0,
    duration: 0,
    end: 0,
    key: label,
    label,
    places: new Map(),
    rank: label,
    sortValues: new Map(),
    start: 0,
    values: [],
    ...fields,
  };
}

describe(SortingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SortingService, {
      providers: [...TAGS_PROVIDERS],
    });

    expect(instance).toBeInstanceOf(SortingService);
  });

  describe("sanitize", () => {
    it("is no levels for no sort", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(service.sanitize(undefined, index)).toStrictEqual([]);
      expect(service.sanitize(null, index)).toStrictEqual([]);
    });

    it("reads a tag sort with no tag as the groups' tag order, and defaults the direction to ascending", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          [
            { sortKey: SortKey.TAG },
            { sortDirection: SortDirection.DESC, sortKey: SortKey.TAG },
          ],
          index,
        ),
      ).toStrictEqual([
        { direction: "asc", key: "order", tag: undefined },
        { direction: "desc", key: "order", tag: undefined },
      ]);
    });

    it("reads the reserved metric slugs as name, count, duration, start and end", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          RESERVED_METRIC_SLUGS.map((metric) => ({
            metric,
            sortDirection: SortDirection.DESC,
            sortKey: SortKey.METRIC,
          })),
          index,
        ),
      ).toStrictEqual(
        RESERVED_METRIC_SLUGS.map((metric) => ({
          direction: "desc",
          key: metric,
          tag: undefined,
        })),
      );
    });

    it("rejects an invalid sort key or direction", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize(
          [
            {
              sortDirection: "sideways" as SortDirection,
              sortKey: SortKey.TAG,
            },
          ],
          index,
        ),
      ).toThrow(/orders by one of/u);
    });

    it("rejects a sort by a catalog metric, or by a metric with no slug, which events and groups cannot yet be ordered by", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize(
          [{ metric: "events", sortKey: SortKey.METRIC }],
          index,
        ),
      ).toThrow("metric");
      expect(() =>
        service.sanitize([{ sortKey: SortKey.METRIC }], index),
      ).toThrow("metric");
    });

    it("rejects a sort by a tag, or a root, the isSortable flag keeps out", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([HIDDEN]);

      expect(() =>
        service.sanitize([{ sortKey: SortKey.TAG, tag: "tag:hidden" }], index),
      ).toThrow(/hidden.*isSortable/u);
      expect(() =>
        service.sanitize([{ sortKey: SortKey.TAG, tag: "hidden" }], index),
      ).toThrow(/hidden.*isSortable/u);
    });

    it("rejects an unknown sort key", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize([{ sortKey: "BOGUS" as unknown as SortKey }], index),
      ).toThrow("sort level");
    });

    it("keeps a sort by a sortable tag alongside non-tag sort levels", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([SIGN, HIDDEN]);

      expect(
        service.sanitize(
          [
            { metric: "name", sortKey: SortKey.METRIC },
            { sortKey: SortKey.TAG, tag: "tag:sign" },
          ],
          index,
        ),
      ).toStrictEqual([
        { direction: "asc", key: "name", tag: undefined },
        { direction: "asc", key: "tag", tag: "tag:sign" },
      ]);
    });
  });

  describe("rank", () => {
    it("places each tag in tree order and prefixes the paths beneath a root and a tag", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(service.rank([]).ranks.size).toBe(0);
      expect(ranks.ranks.get("mars")).toBe(0);
      expect(ranks.ranks.get("venus")).toBe(1);
      expect(ranks.prefixes.get("tag:planet")).toBe("planet_");
      expect(ranks.prefixes.get("venus")).toBe("planet_venus_");
    });
  });

  describe("compileOrder", () => {
    /** The order of events `levels` compile to. */
    async function compile(
      levels: SortLevel[],
      names: string[] = [],
    ): Promise<SortOrder> {
      const { service } = await create();

      return service.compileOrder(levels, {
        names,
        places: new Map([["sign", "p0"]]),
      });
    }

    it("orders by start, end and duration, leaving group keys out", async () => {
      expect.hasAssertions();

      await expect(
        compile([desc("start"), asc("end"), asc("duration"), asc("count")]),
      ).resolves.toStrictEqual({
        joins: [],
        keys: [
          { direction: "desc", expression: "m.start" },
          { direction: "asc", expression: 'm."end"' },
          {
            direction: "asc",
            expression: 'floor(extract(epoch from (m."end" - m.start)) / 60)',
          },
        ],
      });
    });

    it("places names with digits as numbers, quotes escaped", async () => {
      expect.hasAssertions();

      await expect(
        compile([asc("name")], ["Watch 10", "Sun's", "Watch 9", "watch 9"]),
      ).resolves.toStrictEqual({
        joins: [
          "left join (values ('Sun''s', 0), ('watch 9', 1), ('Watch 9', 2), ('Watch 10', 3)) as s0(name, place) on s0.name = m.name",
        ],
        keys: [
          {
            direction: "asc",
            expression: "coalesce(s0.place, 9007199254740991)",
          },
        ],
      });
    });

    it("orders by a tag's placed column, none last", async () => {
      expect.hasAssertions();

      await expect(compile([desc("tag", "sign")])).resolves.toStrictEqual({
        joins: [],
        keys: [
          {
            direction: "desc",
            expression: "coalesce(p.p0, 9007199254740991)",
          },
        ],
      });
    });

    it("leaves out a sort by name of no events, and a tag with no places", async () => {
      expect.hasAssertions();

      await expect(
        compile([asc("name"), asc("tag", "nobody"), asc("tag")]),
      ).resolves.toStrictEqual({ joins: [], keys: [] });
    });
  });

  describe("listPlaces", () => {
    it("gives each tag the lowest place of its paths beneath the sort's tag", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([
        {
          children: [
            { id: "mars", name: "Mars" },
            { id: "venus", name: "Venus" },
          ],
          id: "planet",
          name: "Planet",
        },
      ]);
      const ranks = service.rank(FACETS);
      const keys = new Map(
        ["mars", "venus"].map((id, place) => [
          index.keyById.get(id) ?? "",
          place,
        ]),
      );
      const places = service.listPlaces("tag:planet", index, {
        ...ranks,
        ranks: keys,
      });

      expect(places).toStrictEqual([
        ["mars", 0],
        ["venus", 1],
      ]);
      expect(service.listPlaces("nobody", index, ranks)).toStrictEqual([]);
      // Tags the ranks do not hold come after every one they do.
      expect(
        service.listPlaces("tag:planet", index, { ...ranks, ranks: new Map() }),
      ).toStrictEqual([
        ["mars", Number.MAX_SAFE_INTEGER],
        ["venus", Number.MAX_SAFE_INTEGER],
      ]);
    });
  });

  describe("compareGroup", () => {
    /** The labels of the groups in the order one level puts them. */
    async function order(
      level: SortLevel,
      nodes: GroupNode[],
    ): Promise<string[]> {
      const { service } = await create();
      const ranks = service.rank(FACETS);

      return nodes
        .toSorted((left, right) =>
          service.compareGroup(level, [left, right], ranks),
        )
        .map(({ label }) => label);
    }

    const nodes = [
      node("Week 10", { count: 2, places: new Map([["mars", 1]]), start: 3 }),
      node("Week 9", { count: 3, places: new Map(), start: 2 }),
      node("Week 2", { count: 1, places: new Map([["mars", 0]]), start: 1 }),
    ];

    it("compares names and ranks with digits as numbers", async () => {
      expect.hasAssertions();

      for (const key of ["name", "order"] as const) {
        await expect(order(asc(key), nodes)).resolves.toStrictEqual([
          "Week 2",
          "Week 9",
          "Week 10",
        ]);
      }
    });

    it("compares the measures of a group, either way", async () => {
      expect.hasAssertions();

      await expect(order(desc("count"), nodes)).resolves.toStrictEqual([
        "Week 9",
        "Week 10",
        "Week 2",
      ]);
      await expect(order(asc("start"), nodes)).resolves.toStrictEqual([
        "Week 2",
        "Week 9",
        "Week 10",
      ]);
    });

    it("puts a group with no tag beneath the sort's tag last", async () => {
      expect.hasAssertions();

      await expect(order(asc("tag", "mars"), nodes)).resolves.toStrictEqual([
        "Week 2",
        "Week 10",
        "Week 9",
      ]);
      // A tag the ranks do not know, or no tag at all, leaves the order.
      for (const tag of ["nobody", undefined]) {
        await expect(order(asc("tag", tag), nodes)).resolves.toStrictEqual(
          nodes.map(({ label }) => label),
        );
      }
    });
  });
});
