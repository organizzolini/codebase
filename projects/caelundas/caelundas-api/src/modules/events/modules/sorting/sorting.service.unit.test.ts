import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";
import { SortDirection, SortKey } from "../../events.entities";
import { GroupingPeriodsService } from "../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "../grouping/modules/grouping-tree/grouping-tree.service";

import { RESERVED_METRIC_SLUGS } from "./sorting.constants";
import { SortingService } from "./sorting.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { EventRecord } from "../../events.types";
import type { GroupNode } from "../grouping/grouping.types";
import type { SortLevel } from "./sorting.types";

/** The fields a test sets of an event, instants written as text. */
type EventFields = Partial<Omit<EventRecord, "end" | "start">> &
  Pick<EventRecord, "id"> & { end?: string; start?: string };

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

/** An event with the fields a test does not set left at their defaults. */
function event({ end, start, ...fields }: EventFields): EventRecord {
  return createEventRecord({
    ...fields,
    ...(end === undefined ? {} : { end: new Date(end) }),
    ...(start === undefined ? {} : { start: new Date(start) }),
  });
}

/** A group with the fields a test does not set left at their defaults. */
function node(fields: Partial<GroupNode> & Pick<GroupNode, "id">): GroupNode {
  const events = fields.events ?? [];

  return {
    children: [],
    count: events.length,
    events,
    hasChildren: false,
    key: fields.id,
    label: fields.id,
    level: 0,
    rank: fields.id,
    ...fields,
  };
}

/** A tag an event carries, by id and path. */
function tag(id: string, path: string): EventRecord["tags"][number] {
  return { depth: 1, id, name: id, names: [id], path, slug: id };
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

  describe("orderEvents", () => {
    const early = event({
      durationMinutes: 30,
      end: "2026-03-01T01:00:00.000Z",
      id: "a",
      name: "Event 10",
      start: "2026-03-01T00:00:00.000Z",
      tags: [tag("venus", "planet_venus_retrograde")],
    });
    const late = event({
      durationMinutes: 90,
      end: "2026-03-03T01:00:00.000Z",
      id: "b",
      name: "Event 2",
      start: "2026-03-03T00:00:00.000Z",
      tags: [tag("mars", "planet_mars_retrograde")],
    });
    const tied = event({ durationMinutes: 30, id: "c", name: "Event 3" });
    const names = (events: readonly EventRecord[]): string[] =>
      events.map(({ id }) => id);

    it("keeps the order given when no level orders events", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        names(service.orderEvents([late, early], [], ranks)),
      ).toStrictEqual(["b", "a"]);
      expect(
        names(
          service.orderEvents(
            [late, early],
            [asc("count"), asc("order")],
            ranks,
          ),
        ),
      ).toStrictEqual(["b", "a"]);
    });

    it("orders by name with digits as numbers, either way", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        names(service.orderEvents([early, late], [asc("name")], ranks)),
      ).toStrictEqual(["b", "a"]);
      expect(
        names(service.orderEvents([early, late], [desc("name")], ranks)),
      ).toStrictEqual(["a", "b"]);
    });

    it("reads a name or a duration a selection left out as empty", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const bare = { id: "bare", tags: [] } as unknown as EventRecord;

      expect(
        names(service.orderEvents([early, bare], [asc("name")], ranks)),
      ).toStrictEqual(["bare", "a"]);
      expect(
        names(service.orderEvents([bare, early], [asc("name")], ranks)),
      ).toStrictEqual(["bare", "a"]);
      expect(
        names(service.orderEvents([early, bare], [asc("duration")], ranks)),
      ).toStrictEqual(["bare", "a"]);
      expect(
        names(service.orderEvents([bare, early], [asc("duration")], ranks)),
      ).toStrictEqual(["bare", "a"]);
    });

    it("orders by start, end and duration", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        names(service.orderEvents([late, early], [asc("start")], ranks)),
      ).toStrictEqual(["a", "b"]);
      expect(
        names(service.orderEvents([early, late], [desc("end")], ranks)),
      ).toStrictEqual(["b", "a"]);
      expect(
        names(service.orderEvents([early, late], [desc("duration")], ranks)),
      ).toStrictEqual(["b", "a"]);
    });

    it("breaks a tie with the next level, then keeps the order given", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        names(
          service.orderEvents(
            [early, tied, late],
            [asc("duration"), desc("name")],
            ranks,
          ),
        ),
      ).toStrictEqual(["a", "c", "b"]);
      expect(
        names(service.orderEvents([tied, early], [asc("duration")], ranks)),
      ).toStrictEqual(["c", "a"]);
    });

    it("puts a tag with no place read, and a tag sort with no tag, last", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const stray = event({
        id: "d",
        tags: [tag("pluto", "planet_pluto_retrograde")],
      });

      expect(
        names(
          service.orderEvents([stray, late], [asc("tag", "tag:planet")], ranks),
        ),
      ).toStrictEqual(["b", "d"]);
      expect(
        names(service.orderEvents([late, early], [asc("tag")], ranks)),
      ).toStrictEqual(["b", "a"]);
    });

    it("puts the events with no tag first when descending, as ascending puts them last", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const tagged = event({
        id: "t",
        tags: [tag("mars", "planet_mars_retrograde")],
      });
      const plain = event({ id: "p" });

      expect(
        names(
          service.orderEvents(
            [tagged, plain],
            [asc("tag", "tag:planet")],
            ranks,
          ),
        ),
      ).toStrictEqual(["t", "p"]);
      expect(
        names(
          service.orderEvents(
            [tagged, plain],
            [desc("tag", "tag:planet")],
            ranks,
          ),
        ),
      ).toStrictEqual(["p", "t"]);
    });

    it("orders by the lowest place of a tag beneath the sort's tag, the rest last", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        names(
          service.orderEvents(
            [early, tied, late],
            [asc("tag", "tag:planet")],
            ranks,
          ),
        ),
      ).toStrictEqual(["b", "a", "c"]);
      expect(
        names(
          service.orderEvents(
            [early, tied, late],
            [asc("tag", "unknown")],
            ranks,
          ),
        ),
      ).toStrictEqual(["a", "c", "b"]);
    });

    it("reads a name the selection left out as empty, and a null duration as open", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const unnamed = {
        ...event({ id: "a" }),
        durationMinutes: null,
        name: null,
      };
      const named = event({ durationMinutes: 5, id: "b", name: "b" });

      expect(
        service
          .orderEvents([named, unnamed], [asc("name")], ranks)
          .map((one) => one.id),
      ).toStrictEqual(["a", "b"]);
      expect(
        service
          .orderEvents([named, unnamed], [asc("duration")], ranks)
          .map((one) => one.id),
      ).toStrictEqual(["b", "a"]);
    });

    it("sorts an open duration last in both directions", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const open = { ...event({ id: "open" }), durationMinutes: null };
      const short = event({ durationMinutes: 5, id: "short" });
      const long = event({ durationMinutes: 50, id: "long" });

      expect(
        service
          .orderEvents([open, long, short], [asc("duration")], ranks)
          .map((one) => one.id),
      ).toStrictEqual(["short", "long", "open"]);
      expect(
        service
          .orderEvents([open, short, long], [desc("duration")], ranks)
          .map((one) => one.id),
      ).toStrictEqual(["long", "short", "open"]);
    });

    it("leaves two open durations to the next level", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const open = (id: string): EventRecord => ({
        ...event({ id }),
        durationMinutes: null,
      });

      expect(
        service
          .orderEvents(
            [open("b"), open("a")],
            [asc("duration"), asc("name")],
            ranks,
          )
          .map((one) => one.id),
      ).toStrictEqual(["a", "b"]);
    });

    it("sorts an open start before every date and an open end after every date", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const dated = event({ id: "dated" });
      const open = { ...event({ id: "open" }), end: null, start: null };
      const order = (level: SortLevel): string[] =>
        service
          .orderEvents([dated, open, dated], [level], ranks)
          .map((one) => one.id);

      expect(order(asc("start"))).toStrictEqual(["open", "dated", "dated"]);
      expect(order(desc("start"))).toStrictEqual(["dated", "dated", "open"]);
      expect(order(asc("end"))).toStrictEqual(["dated", "dated", "open"]);
      expect(order(desc("end"))).toStrictEqual(["open", "dated", "dated"]);
    });
  });

  describe("orderGroups", () => {
    const first = event({
      durationMinutes: 10,
      end: "2026-03-05T00:00:00.000Z",
      id: "e1",
      start: "2026-03-04T00:00:00.000Z",
      tags: [tag("venus", "planet_venus_retrograde")],
    });
    const second = event({
      durationMinutes: 60,
      end: "2026-03-02T00:00:00.000Z",
      id: "e2",
      start: "2026-03-01T00:00:00.000Z",
      tags: [tag("mars", "planet_mars_retrograde")],
    });
    const third = event({ id: "e3", start: "2026-03-09T00:00:00.000Z" });
    const alpha = node({
      events: [first, third],
      id: "alpha",
      label: "Group 10",
      rank: "0",
    });
    const beta = node({
      events: [second],
      id: "beta",
      label: "Group 2",
      rank: "1",
    });
    const gamma = node({
      events: [],
      id: "gamma",
      label: "Group 3",
      rank: "2",
    });
    const keys = (nodes: readonly GroupNode[]): string[] =>
      nodes.map(({ id }) => id);

    it("keeps the default order when there is no level", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(keys(service.orderGroups([beta, alpha], [], ranks))).toStrictEqual(
        ["beta", "alpha"],
      );
    });

    it("orders by tag order or name, either way", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        keys(service.orderGroups([beta, alpha], [desc("order")], ranks)),
      ).toStrictEqual(["beta", "alpha"]);
      expect(
        keys(service.orderGroups([alpha, beta], [asc("name")], ranks)),
      ).toStrictEqual(["beta", "alpha"]);
    });

    it("orders by count, start, end and duration", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        keys(service.orderGroups([gamma, beta, alpha], [desc("count")], ranks)),
      ).toStrictEqual(["alpha", "beta", "gamma"]);
      expect(
        keys(service.orderGroups([alpha, beta], [asc("start")], ranks)),
      ).toStrictEqual(["beta", "alpha"]);
      expect(
        keys(service.orderGroups([alpha, beta, gamma], [asc("end")], ranks)),
      ).toStrictEqual(["gamma", "alpha", "beta"]);
      expect(
        keys(service.orderGroups([alpha, beta], [desc("duration")], ranks)),
      ).toStrictEqual(["beta", "alpha"]);
    });

    it("orders a group of open events as before every start, after every end and of no duration", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const open = node({
        events: [
          {
            ...event({ id: "open" }),
            durationMinutes: null,
            end: null,
            start: null,
          },
        ],
        id: "open",
      });
      const order = (level: SortLevel): string[] =>
        keys(service.orderGroups([beta, open], [level], ranks));

      expect(order(asc("start"))).toStrictEqual(["open", "beta"]);
      expect(order(asc("end"))).toStrictEqual(["beta", "open"]);
      expect(order(asc("duration"))).toStrictEqual(["open", "beta"]);
    });

    it("leaves two groups open at the same edge to the next level", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const open = (id: string): GroupNode =>
        node({
          events: [{ ...event({ id }), end: null, start: null }],
          id,
        });
      const order = (key: SortLevel["key"]): string[] =>
        keys(
          service.orderGroups(
            [open("b"), open("a")],
            [asc(key), asc("name")],
            ranks,
          ),
        );

      expect(order("start")).toStrictEqual(["a", "b"]);
      expect(order("end")).toStrictEqual(["a", "b"]);
    });

    it("orders by the lowest place of a tag its events carry beneath the sort's tag", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        keys(
          service.orderGroups(
            [alpha, beta, gamma],
            [asc("tag", "tag:planet")],
            ranks,
          ),
        ),
      ).toStrictEqual(["beta", "alpha", "gamma"]);
      expect(
        keys(
          service.orderGroups([alpha, beta], [asc("tag", "unknown")], ranks),
        ),
      ).toStrictEqual(["alpha", "beta"]);
      expect(
        keys(service.orderGroups([alpha, beta], [asc("tag")], ranks)),
      ).toStrictEqual(["alpha", "beta"]);
    });

    it("puts the groups with no tag first when descending, as ascending puts them last", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(
        keys(
          service.orderGroups(
            [alpha, beta, gamma],
            [desc("tag", "tag:planet")],
            ranks,
          ),
        ),
      ).toStrictEqual(["gamma", "alpha", "beta"]);
    });

    it("orders derived groups by the heading the web shows, not by their raw key", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const derived = (key: string): GroupNode["events"] => [
        event({
          groups: [[{ key, label: null, path: null, rank: null }]],
          id: key,
        }),
      ];
      const tree = new GroupingTreeService(
        new NaturalOrderService(),
        new GroupingPeriodsService(),
      ).buildGroupTree(
        [
          ...derived("month_2026_03"),
          ...derived("month_2026_04"),
          ...derived("month_2026_01"),
        ],
        [{ field: "month", tags: [] }],
      );

      expect(tree.map(({ label }) => label)).toStrictEqual([
        "January 2026",
        "March 2026",
        "April 2026",
      ]);
      expect(
        service
          .orderGroups(tree, [asc("name")], ranks)
          .map(({ label }) => label),
      ).toStrictEqual(["April 2026", "January 2026", "March 2026"]);
    });

    it("breaks a tie with the next level and orders every level of the tree", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);
      const parent = node({
        children: [alpha, beta],
        events: [first, second, third],
        id: "parent",
      });
      const [sorted] = service.orderGroups(
        [parent],
        [desc("count"), desc("name")],
        ranks,
      );

      expect(keys(sorted?.children ?? [])).toStrictEqual(["alpha", "beta"]);
      expect(parent.children[0]).toBe(alpha);
      expect(
        keys(
          service.orderGroups(
            [node({ events: [second], id: "x", label: "A" }), beta],
            [asc("count"), desc("name")],
            ranks,
          ),
        ),
      ).toStrictEqual(["beta", "x"]);
    });
  });
});
