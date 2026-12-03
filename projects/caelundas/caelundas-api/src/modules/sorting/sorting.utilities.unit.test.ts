import { describe, expect, it } from "vitest";

import { buildGroupTree } from "../grouping/grouping-tree.utilities";

import { createTagRanks, orderEvents, orderGroups } from "./sorting.utilities";

import type { CalendarEventEntity } from "../events/modules/calendar-event/calendar-event.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { SortLevel } from "./sorting.types";

/** An event with the fields a test does not set left at their defaults. */
function event(
  fields: Partial<CalendarEventEntity> & Pick<CalendarEventEntity, "id">,
): CalendarEventEntity {
  return {
    durationMinutes: 0,
    end: "2026-03-01T00:00:00.000Z",
    groups: [],
    name: fields.id,
    note: "",
    start: "2026-03-01T00:00:00.000Z",
    startLocalDay: "2026-03-01",
    startLocalHour: 0,
    tags: [],
    timezone: "UTC",
    ...fields,
  };
}

/** A group with the fields a test does not set left at their defaults. */
function node(fields: Partial<GroupNode> & Pick<GroupNode, "id">): GroupNode {
  const events = fields.events ?? [];

  return {
    children: [],
    count: events.length,
    events,
    key: fields.id,
    label: fields.id,
    rank: fields.id,
    ...fields,
  };
}

/** A tag an event carries, by id and path. */
function tag(id: string, path: string): CalendarEventEntity["tags"][number] {
  return { depth: 1, id, name: id, path, slug: id };
}

const FACETS = [
  {
    id: "planet",
    name: "Planet",
    values: [
      { id: "mars", path: "Mars" },
      { id: "venus", path: "Venus" },
    ],
  },
] as unknown as EventFacetEntity[];
const RANKS = createTagRanks(FACETS);
const asc = (key: SortLevel["key"], tagId?: string): SortLevel => ({
  direction: "asc",
  key,
  tag: tagId,
});
const desc = (key: SortLevel["key"], tagId?: string): SortLevel => ({
  direction: "desc",
  key,
  tag: tagId,
});

describe("sorting utilities", () => {
  describe(createTagRanks, () => {
    it("places each tag in tree order and prefixes the paths beneath a root and a tag", () => {
      expect.hasAssertions();

      expect(RANKS.ranks.get("mars")).toBe(0);
      expect(RANKS.ranks.get("venus")).toBe(1);
      expect(RANKS.prefixes.get("tag:planet")).toBe("Planet / ");
      expect(RANKS.prefixes.get("venus")).toBe("Planet / Venus / ");
    });
  });

  describe(orderEvents, () => {
    const early = event({
      durationMinutes: 30,
      end: "2026-03-01T01:00:00.000Z",
      id: "a",
      name: "Event 10",
      start: "2026-03-01T00:00:00.000Z",
      tags: [tag("venus", "Planet / Venus / Retrograde")],
    });
    const late = event({
      durationMinutes: 90,
      end: "2026-03-03T01:00:00.000Z",
      id: "b",
      name: "Event 2",
      start: "2026-03-03T00:00:00.000Z",
      tags: [tag("mars", "Planet / Mars / Retrograde")],
    });
    const tied = event({ durationMinutes: 30, id: "c", name: "Event 3" });
    const names = (events: readonly CalendarEventEntity[]): string[] =>
      events.map(({ id }) => id);

    it("keeps the order given when no level orders events", () => {
      expect.hasAssertions();

      expect(names(orderEvents([late, early], [], RANKS))).toStrictEqual([
        "b",
        "a",
      ]);
      expect(
        names(orderEvents([late, early], [asc("count"), asc("order")], RANKS)),
      ).toStrictEqual(["b", "a"]);
    });

    it("orders by name with digits as numbers, either way", () => {
      expect.hasAssertions();

      expect(
        names(orderEvents([early, late], [asc("name")], RANKS)),
      ).toStrictEqual(["b", "a"]);
      expect(
        names(orderEvents([early, late], [desc("name")], RANKS)),
      ).toStrictEqual(["a", "b"]);
    });

    it("orders by start, end and duration", () => {
      expect.hasAssertions();

      expect(
        names(orderEvents([late, early], [asc("start")], RANKS)),
      ).toStrictEqual(["a", "b"]);
      expect(
        names(orderEvents([early, late], [desc("end")], RANKS)),
      ).toStrictEqual(["b", "a"]);
      expect(
        names(orderEvents([early, late], [desc("duration")], RANKS)),
      ).toStrictEqual(["b", "a"]);
    });

    it("breaks a tie with the next level, then keeps the order given", () => {
      expect.hasAssertions();

      expect(
        names(
          orderEvents(
            [early, tied, late],
            [asc("duration"), desc("name")],
            RANKS,
          ),
        ),
      ).toStrictEqual(["a", "c", "b"]);
      expect(
        names(orderEvents([tied, early], [asc("duration")], RANKS)),
      ).toStrictEqual(["c", "a"]);
    });

    it("puts a tag with no place read, and a tag sort with no tag, last", () => {
      expect.hasAssertions();

      const stray = event({
        id: "d",
        tags: [tag("pluto", "Planet / Pluto / Retrograde")],
      });

      expect(
        names(orderEvents([stray, late], [asc("tag", "tag:planet")], RANKS)),
      ).toStrictEqual(["b", "d"]);
      expect(
        names(orderEvents([late, early], [asc("tag")], RANKS)),
      ).toStrictEqual(["b", "a"]);
    });

    it("puts the events with no tag first when descending, as ascending puts them last", () => {
      expect.hasAssertions();

      const tagged = event({
        id: "t",
        tags: [tag("mars", "Planet / Mars / Retrograde")],
      });
      const plain = event({ id: "p" });

      expect(
        names(orderEvents([tagged, plain], [asc("tag", "tag:planet")], RANKS)),
      ).toStrictEqual(["t", "p"]);
      expect(
        names(orderEvents([tagged, plain], [desc("tag", "tag:planet")], RANKS)),
      ).toStrictEqual(["p", "t"]);
    });

    it("orders by the lowest place of a tag beneath the sort's tag, the rest last", () => {
      expect.hasAssertions();

      expect(
        names(
          orderEvents([early, tied, late], [asc("tag", "tag:planet")], RANKS),
        ),
      ).toStrictEqual(["b", "a", "c"]);
      expect(
        names(orderEvents([early, tied, late], [asc("tag", "unknown")], RANKS)),
      ).toStrictEqual(["a", "c", "b"]);
    });

    it("reads a name or duration the selection left out as empty or none", () => {
      const unnamed = event({ durationMinutes: null, id: "a", name: null });
      const named = event({ durationMinutes: 5, id: "b", name: "b" });

      expect(
        orderEvents([named, unnamed], [asc("name")], RANKS).map(
          (one) => one.id,
        ),
      ).toStrictEqual(["a", "b"]);
      expect(
        orderEvents([named, unnamed], [asc("duration")], RANKS).map(
          (one) => one.id,
        ),
      ).toStrictEqual(["a", "b"]);
    });
  });

  describe(orderGroups, () => {
    const first = event({
      durationMinutes: 10,
      end: "2026-03-05T00:00:00.000Z",
      id: "e1",
      start: "2026-03-04T00:00:00.000Z",
      tags: [tag("venus", "Planet / Venus / Retrograde")],
    });
    const second = event({
      durationMinutes: 60,
      end: "2026-03-02T00:00:00.000Z",
      id: "e2",
      start: "2026-03-01T00:00:00.000Z",
      tags: [tag("mars", "Planet / Mars / Retrograde")],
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

    it("keeps the default order when there is no level", () => {
      expect.hasAssertions();

      expect(keys(orderGroups([beta, alpha], [], RANKS))).toStrictEqual([
        "beta",
        "alpha",
      ]);
    });

    it("orders by tag order or name, either way", () => {
      expect.hasAssertions();

      expect(
        keys(orderGroups([beta, alpha], [desc("order")], RANKS)),
      ).toStrictEqual(["beta", "alpha"]);
      expect(
        keys(orderGroups([alpha, beta], [asc("name")], RANKS)),
      ).toStrictEqual(["beta", "alpha"]);
    });

    it("orders by count, first start, end and duration", () => {
      expect.hasAssertions();

      expect(
        keys(orderGroups([gamma, beta, alpha], [desc("count")], RANKS)),
      ).toStrictEqual(["alpha", "beta", "gamma"]);
      expect(
        keys(orderGroups([alpha, beta, gamma], [asc("first")], RANKS)),
      ).toStrictEqual(["gamma", "beta", "alpha"]);
      expect(
        keys(orderGroups([alpha, beta], [asc("start")], RANKS)),
      ).toStrictEqual(["beta", "alpha"]);
      expect(
        keys(orderGroups([alpha, beta, gamma], [asc("end")], RANKS)),
      ).toStrictEqual(["gamma", "alpha", "beta"]);
      expect(
        keys(orderGroups([alpha, beta], [desc("duration")], RANKS)),
      ).toStrictEqual(["beta", "alpha"]);
    });

    it("counts an event whose duration the selection left out as none", () => {
      expect.hasAssertions();

      const blank = node({
        events: [event({ durationMinutes: null, id: "n" })],
        id: "blank",
      });

      expect(
        keys(orderGroups([alpha, blank], [asc("duration")], RANKS)),
      ).toStrictEqual(["blank", "alpha"]);
    });

    it("orders by the lowest place of a tag its events carry beneath the sort's tag", () => {
      expect.hasAssertions();

      expect(
        keys(
          orderGroups([alpha, beta, gamma], [asc("tag", "tag:planet")], RANKS),
        ),
      ).toStrictEqual(["beta", "alpha", "gamma"]);
      expect(
        keys(orderGroups([alpha, beta], [asc("tag", "unknown")], RANKS)),
      ).toStrictEqual(["alpha", "beta"]);
    });

    it("puts the groups with no tag first when descending, as ascending puts them last", () => {
      expect.hasAssertions();

      expect(
        keys(
          orderGroups([alpha, beta, gamma], [desc("tag", "tag:planet")], RANKS),
        ),
      ).toStrictEqual(["gamma", "alpha", "beta"]);
    });

    it("orders derived groups by the heading the web shows, not by their raw key", () => {
      expect.hasAssertions();

      const derived = (key: string): GroupNode["events"] => [
        event({
          groups: [[{ key, label: null, path: null, rank: null }]],
          id: key,
        }),
      ];
      const tree = buildGroupTree(
        [...derived("2026-03"), ...derived("2026-04"), ...derived("2026-01")],
        [{ field: "month", tags: [] }],
        new Map(),
      );

      expect(tree.map(({ label }) => label)).toStrictEqual([
        "January 2026",
        "March 2026",
        "April 2026",
      ]);
      expect(
        orderGroups(tree, [asc("name")], RANKS).map(({ label }) => label),
      ).toStrictEqual(["April 2026", "January 2026", "March 2026"]);
    });

    it("leaves the order of a metric sort to the metrics query", () => {
      expect.hasAssertions();

      expect(
        keys(orderGroups([beta, alpha], [asc("metric")], RANKS)),
      ).toStrictEqual(["beta", "alpha"]);
    });

    it("breaks a tie with the next level and orders every level of the tree", () => {
      expect.hasAssertions();

      const parent = node({
        children: [alpha, beta],
        events: [first, second, third],
        id: "parent",
      });
      const [sorted] = orderGroups(
        [parent],
        [desc("count"), desc("name")],
        RANKS,
      );

      expect(keys(sorted?.children ?? [])).toStrictEqual(["alpha", "beta"]);
      expect(parent.children[0]).toBe(alpha);
      expect(
        keys(
          orderGroups(
            [node({ events: [second], id: "x", label: "A" }), beta],
            [asc("count"), desc("name")],
            RANKS,
          ),
        ),
      ).toStrictEqual(["beta", "x"]);
    });
  });
});
