import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import {
  CalendarEventEntity,
  CalendarEventTagEntity,
} from "../../../events/events.entities";
import { EventGroupKeyEntity } from "../../../grouping/event-group-key.entities";
import { EventGroupNodeEntity } from "../../../grouping/event-group-node.entities";
import { GroupingLabelsService } from "../../../grouping/modules/labels/grouping-labels.service";
import { GroupingTreeService } from "../../../grouping/modules/tree/grouping-tree.service";

import type { EventRecord } from "../../../events/events.types";
import type { GroupNode } from "../../../grouping/grouping.types";
import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { SortLevel } from "../../sorting.types";

/** The fields a test sets of an event, instants written as text. */
type EventFields = Partial<Omit<EventRecord, "end" | "start">> &
  Pick<EventRecord, "id"> & { end?: string; start?: string };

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

  return Object.assign(new EventGroupNodeEntity(), {
    children: [],
    count: events.length,
    events,
    key: fields.id,
    label: fields.id,
    rank: fields.id,
    ...fields,
  });
}

/** A tag an event carries, by id and path. */
function tag(id: string, path: string): EventRecord["tags"][number] {
  return Object.assign(new CalendarEventTagEntity(), {
    depth: 1,
    id,
    name: id,
    path,
    slug: id,
  });
}

const service = new SortingOrderService(new NaturalOrderService());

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
const RANKS = service.createTagRanks(FACETS);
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

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";

import { SortingOrderService } from "./sorting-order.service";

describe(SortingOrderService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SortingOrderService, {
      providers: [NaturalOrderService],
    });

    expect(instance).toBeInstanceOf(SortingOrderService);
  });

  describe("sorting utilities", () => {
    describe("createTagRanks", () => {
      it("places each tag in tree order and prefixes the paths beneath a root and a tag", () => {
        expect.hasAssertions();

        expect(RANKS.ranks.get("mars")).toBe(0);
        expect(RANKS.ranks.get("venus")).toBe(1);
        expect(RANKS.prefixes.get("tag:planet")).toBe("Planet / ");
        expect(RANKS.prefixes.get("venus")).toBe("Planet / Venus / ");
      });
    });

    describe("orderEvents", () => {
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
      const names = (events: readonly EventRecord[]): string[] =>
        events.map(({ id }) => id);

      it("keeps the order given when no level orders events", () => {
        expect.hasAssertions();

        expect(
          names(service.orderEvents([late, early], [], RANKS)),
        ).toStrictEqual(["b", "a"]);
        expect(
          names(
            service.orderEvents(
              [late, early],
              [asc("count"), asc("order")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["b", "a"]);
      });

      it("orders by name with digits as numbers, either way", () => {
        expect.hasAssertions();

        expect(
          names(service.orderEvents([early, late], [asc("name")], RANKS)),
        ).toStrictEqual(["b", "a"]);
        expect(
          names(service.orderEvents([early, late], [desc("name")], RANKS)),
        ).toStrictEqual(["a", "b"]);
      });

      it("reads a name or a duration a selection left out as empty", () => {
        expect.hasAssertions();

        const bare = { id: "bare", tags: [] } as unknown as EventRecord;

        expect(
          names(service.orderEvents([early, bare], [asc("name")], RANKS)),
        ).toStrictEqual(["bare", "a"]);
        expect(
          names(service.orderEvents([bare, early], [asc("name")], RANKS)),
        ).toStrictEqual(["bare", "a"]);
        expect(
          names(service.orderEvents([early, bare], [asc("duration")], RANKS)),
        ).toStrictEqual(["bare", "a"]);
        expect(
          names(service.orderEvents([bare, early], [asc("duration")], RANKS)),
        ).toStrictEqual(["bare", "a"]);
      });

      it("orders by start, end and duration", () => {
        expect.hasAssertions();

        expect(
          names(service.orderEvents([late, early], [asc("start")], RANKS)),
        ).toStrictEqual(["a", "b"]);
        expect(
          names(service.orderEvents([early, late], [desc("end")], RANKS)),
        ).toStrictEqual(["b", "a"]);
        expect(
          names(service.orderEvents([early, late], [desc("duration")], RANKS)),
        ).toStrictEqual(["b", "a"]);
      });

      it("breaks a tie with the next level, then keeps the order given", () => {
        expect.hasAssertions();

        expect(
          names(
            service.orderEvents(
              [early, tied, late],
              [asc("duration"), desc("name")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["a", "c", "b"]);
        expect(
          names(service.orderEvents([tied, early], [asc("duration")], RANKS)),
        ).toStrictEqual(["c", "a"]);
      });

      it("puts a tag with no place read, and a tag sort with no tag, last", () => {
        expect.hasAssertions();

        const stray = event({
          id: "d",
          tags: [tag("pluto", "Planet / Pluto / Retrograde")],
        });

        expect(
          names(
            service.orderEvents(
              [stray, late],
              [asc("tag", "tag:planet")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["b", "d"]);
        expect(
          names(service.orderEvents([late, early], [asc("tag")], RANKS)),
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
          names(
            service.orderEvents(
              [tagged, plain],
              [asc("tag", "tag:planet")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["t", "p"]);
        expect(
          names(
            service.orderEvents(
              [tagged, plain],
              [desc("tag", "tag:planet")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["p", "t"]);
      });

      it("orders by the lowest place of a tag beneath the sort's tag, the rest last", () => {
        expect.hasAssertions();

        expect(
          names(
            service.orderEvents(
              [early, tied, late],
              [asc("tag", "tag:planet")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["b", "a", "c"]);
        expect(
          names(
            service.orderEvents(
              [early, tied, late],
              [asc("tag", "unknown")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["a", "c", "b"]);
      });

      it("reads a name or duration the selection left out as empty or none", () => {
        const unnamed: CalendarEventEntity = Object.assign(
          new CalendarEventEntity(),
          {
            ...event({ id: "a" }),
            durationMinutes: null,
            name: null,
          },
        );
        const named = event({ durationMinutes: 5, id: "b", name: "b" });

        expect(
          service
            .orderEvents([named, unnamed], [asc("name")], RANKS)
            .map((one) => one.id),
        ).toStrictEqual(["a", "b"]);
        expect(
          service
            .orderEvents([named, unnamed], [asc("duration")], RANKS)
            .map((one) => one.id),
        ).toStrictEqual(["a", "b"]);
      });
    });

    describe("orderGroups", () => {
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

        expect(
          keys(service.orderGroups([beta, alpha], [], RANKS)),
        ).toStrictEqual(["beta", "alpha"]);
      });

      it("orders by tag order or name, either way", () => {
        expect.hasAssertions();

        expect(
          keys(service.orderGroups([beta, alpha], [desc("order")], RANKS)),
        ).toStrictEqual(["beta", "alpha"]);
        expect(
          keys(service.orderGroups([alpha, beta], [asc("name")], RANKS)),
        ).toStrictEqual(["beta", "alpha"]);
      });

      it("orders by count, first start, end and duration", () => {
        expect.hasAssertions();

        expect(
          keys(
            service.orderGroups([gamma, beta, alpha], [desc("count")], RANKS),
          ),
        ).toStrictEqual(["alpha", "beta", "gamma"]);
        expect(
          keys(
            service.orderGroups([alpha, beta, gamma], [asc("first")], RANKS),
          ),
        ).toStrictEqual(["gamma", "beta", "alpha"]);
        expect(
          keys(service.orderGroups([alpha, beta], [asc("start")], RANKS)),
        ).toStrictEqual(["beta", "alpha"]);
        expect(
          keys(service.orderGroups([alpha, beta, gamma], [asc("end")], RANKS)),
        ).toStrictEqual(["gamma", "alpha", "beta"]);
        expect(
          keys(service.orderGroups([alpha, beta], [desc("duration")], RANKS)),
        ).toStrictEqual(["beta", "alpha"]);
      });

      it("orders by the lowest place of a tag its events carry beneath the sort's tag", () => {
        expect.hasAssertions();

        expect(
          keys(
            service.orderGroups(
              [alpha, beta, gamma],
              [asc("tag", "tag:planet")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["beta", "alpha", "gamma"]);
        expect(
          keys(
            service.orderGroups([alpha, beta], [asc("tag", "unknown")], RANKS),
          ),
        ).toStrictEqual(["alpha", "beta"]);
        expect(
          keys(service.orderGroups([alpha, beta], [asc("tag")], RANKS)),
        ).toStrictEqual(["alpha", "beta"]);
      });

      it("puts the groups with no tag first when descending, as ascending puts them last", () => {
        expect.hasAssertions();

        expect(
          keys(
            service.orderGroups(
              [alpha, beta, gamma],
              [desc("tag", "tag:planet")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["gamma", "alpha", "beta"]);
      });

      it("orders derived groups by the heading the web shows, not by their raw key", () => {
        expect.hasAssertions();

        const derived = (key: string): GroupNode["events"] => [
          event({
            groups: [
              [
                Object.assign(new EventGroupKeyEntity(), {
                  key,
                  label: null,
                  path: null,
                  rank: null,
                }),
              ],
            ],
            id: key,
          }),
        ];
        const tree = new GroupingTreeService(
          new NaturalOrderService(),
        ).buildGroupTree(
          [...derived("2026-03"), ...derived("2026-04"), ...derived("2026-01")],
          [{ field: "month", tags: [] }],
          {
            format: (field, key) =>
              new GroupingLabelsService().formatDerivedKey(field, key),
            names: new Map(),
          },
        );

        expect(tree.map(({ label }) => label)).toStrictEqual([
          "January 2026",
          "March 2026",
          "April 2026",
        ]);
        expect(
          service
            .orderGroups(tree, [asc("name")], RANKS)
            .map(({ label }) => label),
        ).toStrictEqual(["April 2026", "January 2026", "March 2026"]);
      });

      it("leaves the order of a metric sort to the metrics query", () => {
        expect.hasAssertions();

        expect(
          keys(service.orderGroups([beta, alpha], [asc("metric")], RANKS)),
        ).toStrictEqual(["beta", "alpha"]);
      });

      it("breaks a tie with the next level and orders every level of the tree", () => {
        expect.hasAssertions();

        const parent = node({
          children: [alpha, beta],
          events: [first, second, third],
          id: "parent",
        });
        const [sorted] = service.orderGroups(
          [parent],
          [desc("count"), desc("name")],
          RANKS,
        );

        expect(keys(sorted?.children ?? [])).toStrictEqual(["alpha", "beta"]);
        expect(parent.children[0]).toBe(alpha);
        expect(
          keys(
            service.orderGroups(
              [node({ events: [second], id: "x", label: "A" }), beta],
              [asc("count"), desc("name")],
              RANKS,
            ),
          ),
        ).toStrictEqual(["beta", "x"]);
      });
    });
  });
});
