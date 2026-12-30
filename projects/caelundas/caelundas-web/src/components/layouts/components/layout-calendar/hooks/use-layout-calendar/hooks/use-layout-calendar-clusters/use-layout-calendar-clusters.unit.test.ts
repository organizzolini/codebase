import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { isOpenAt } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useAttributeIndex } from "../../../use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index";

import { useLayoutCalendarClusters } from "./use-layout-calendar-clusters";
import { CROWDING_LIMITS } from "./use-layout-calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

const { createAttributeIndex } = renderHook(() => useAttributeIndex()).result
  .current;
const { setOpenAt } = renderHook(() => useOpenPlaces()).result.current;

function event(
  id: string,
  start: Date,
  end: Date = start,
): CalendarEventRecord {
  return {
    attributes: [],
    color: null,
    durationMinutes: Math.round((end.getTime() - start.getTime()) / 60_000),
    end,
    id,
    name: id,
    note: id,
    start,
    timezone: "UTC",
  };
}

const at = (id: string, minute: number): CalendarEventRecord =>
  event(id, new Date(Date.UTC(2026, 2, 4, 10, minute)));

// Five events within ten minutes of the first, on 4 March: more than a week takes.
const EVENTS = [at("a", 0), at("b", 2), at("c", 5), at("d", 7), at("e", 10)];
const ANCHOR = new Date(Date.UTC(2026, 2, 4));
const GROUPING = { facets: [] };
const OPENING = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};
const EVENT_TYPES = { facets: ["event-type"] };
const ATTRIBUTES = createAttributeIndex(
  createEventGroupFields([
    valuedAttribute({
      id: "event-type",
      name: "Event Type",
      values: [
        attributeValue({
          count: 1,
          id: "event-type-planetary",
          name: "Planetary",
        }),
        attributeValue({ count: 1, id: "event-type-eclipse", name: "Eclipse" }),
      ],
    }),
  ]),
);

/** Events of 4 March from one hour to another, of the event types given. */
function between(
  id: string,
  [from, to]: readonly [string, string],
  types: readonly string[] = ["Planetary"],
): CalendarEventRecord {
  return createRecord(
    id,
    `2026-03-04T${from}:00Z`,
    `2026-03-04T${to}:00Z`,
    types,
  );
}

/** As many events side by side from 10:00 as asked, ids counted from the prefix. */
function crowd(
  count: number,
  prefix = "a",
  types: readonly string[] = ["Planetary"],
): CalendarEventRecord[] {
  return Array.from({ length: count }, (_, index) =>
    between(`${prefix}${String(index)}`, ["10:00", "11:00"], types),
  );
}

/** What a layout draws of the events: each block's name and members, and the events left as they are. */
function draw(
  layout: LayoutName,
  events: readonly CalendarEventRecord[],
  order: readonly string[] = [],
): { alone: string[]; blocks: Record<string, string[]> } {
  const opening = {
    ...OPENING,
    groups: order.map((key) => ({
      children: null,
      count: 1,
      events: null,
      hasChildren: false,
      id: `/0:${key}`,
      key,
      label: key,
      level: 0,
    })),
  };
  const { events: shownEvents, members } = renderHook(() =>
    useLayoutCalendarClusters({
      anchor: ANCHOR,
      attributes: ATTRIBUTES,
      crowdingLimit: pickLimit(layout, false),
      events,
      grouping: EVENT_TYPES,
      layout,
      opening,
      timeZone: "UTC",
    }),
  ).result.current;
  const blocks: Record<string, string[]> = {};
  const alone: string[] = [];

  for (const event of shownEvents) {
    const behind = members.get(event.id);

    if (behind === undefined) {
      alone.push(event.id);
    } else {
      blocks[event.name] = behind.map((member) => member.id);
    }
  }

  return { alone, blocks };
}

function pickLimit(layout: LayoutName, compact: boolean): number | undefined {
  if (layout === "calendar-month") {
    return undefined;
  }

  return layout === "calendar-day" && !compact
    ? CROWDING_LIMITS.day
    : CROWDING_LIMITS.week;
}

const ids = (events: readonly CalendarEventRecord[]): string[] =>
  events.map((event) => event.id);

function render(
  layout: LayoutName,
  events: readonly CalendarEventRecord[] = EVENTS,
  overrides: { compact?: boolean } = {},
): ReturnType<
  typeof renderHook<ReturnType<typeof useLayoutCalendarClusters>, unknown>
> {
  return renderHook(() =>
    useLayoutCalendarClusters({
      anchor: new Date(Date.UTC(2026, 2, 4)),
      events,
      grouping: { facets: [] },
      layout,
      opening: OPENING,
      timeZone: "UTC",
      // The scale hooks give these: the month merges nothing, a phone's day merges as a week.
      crowdingLimit: pickLimit(layout, overrides.compact === true),
    }),
  );
}

function shown(
  view: LayoutName,
  overrides: { compact?: boolean } = {},
): string[] {
  return render(view, EVENTS, overrides).result.current.events.map(
    (merged) => merged.id,
  );
}

describe(useLayoutCalendarClusters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutCalendarClusters({
        anchor: new Date(Date.UTC(2026, 2, 4)),
        crowdingLimit: CROWDING_LIMITS.week,
        events: [],
        grouping: { facets: [] },
        layout: "calendar-week",
        opening: OPENING,
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      events: [],
      expanded: new Set(),
      groups: new Map(),
      handleEventClick: expect.any(Function),
      members: new Map(),
      origins: new Map(),
    });
  });

  it("keeps its members the same across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutCalendarClusters({
        anchor: ANCHOR,
        crowdingLimit: CROWDING_LIMITS.week,
        events: EVENTS,
        grouping: GROUPING,
        layout: "calendar-week",
        opening: OPENING,
        timeZone: "UTC",
      }),
    );
    const first = result.current;

    rerender();

    expect(result.current.events).toBe(first.events);
    expect(result.current.groups).toBe(first.groups);
    expect(result.current.members).toBe(first.members);
    expect(result.current.origins).toBe(first.origins);
    expect(result.current.expanded).toBe(first.expanded);
    expect(result.current.handleEventClick).toBe(first.handleEventClick);
  });

  describe("where a week is crowded", () => {
    it("draws no block for four events side by side", () => {
      const events = crowd(4);

      expect(draw("calendar-week", events)).toStrictEqual({
        alone: ids(events),
        blocks: {},
      });
    });

    it("draws one block of five events of one group side by side", () => {
      const events = crowd(5);

      expect(draw("calendar-week", events)).toStrictEqual({
        alone: [],
        blocks: { "5 Planetary": ids(events) },
      });
    });

    it("leaves an event alone in its group as itself", () => {
      const events = crowd(4);

      expect(
        draw("calendar-week", [...events, ...crowd(1, "s", ["Eclipse"])]),
      ).toStrictEqual({
        alone: ["s0"],
        blocks: { "4 Planetary": ids(events) },
      });
    });

    it("leaves the same group's events of a quiet afternoon alone", () => {
      const morning = crowd(5);
      const later = [
        between("b", ["15:00", "16:00"]),
        between("c", ["15:00", "16:00"]),
      ];

      expect(draw("calendar-week", [...morning, ...later])).toStrictEqual({
        alone: ["b", "c"],
        blocks: { "5 Planetary": ids(morning) },
      });
    });

    it("counts events one ending as another starts as apart", () => {
      const events = [
        between("a", ["10:00", "11:00"]),
        between("b", ["10:00", "11:00"]),
        between("c", ["10:00", "11:00"]),
        between("d", ["11:00", "12:00"]),
        between("e", ["11:00", "12:00"]),
      ];

      expect(draw("calendar-week", events)).toStrictEqual({
        alone: ids(events),
        blocks: {},
      });
    });

    it("counts an instant as half an hour long, and no longer", () => {
      const instants = [
        ...Array.from({ length: 4 }, (_, index) =>
          between(`i${String(index)}`, ["10:00", "10:00"]),
        ),
        between("near", ["10:29", "10:29"]),
      ];
      const past = [
        ...instants.slice(0, 4),
        between("far", ["10:30", "10:30"]),
      ];

      expect(draw("calendar-week", instants).blocks).toStrictEqual({
        "5 Planetary": ids(instants),
      });
      expect(draw("calendar-week", past).blocks).toStrictEqual({});
    });

    it("makes one stretch of two that share an event", () => {
      const long = between("long", ["10:00", "16:00"]);
      const early = crowd(4);
      const late = ["b0", "b1", "b2", "b3"].map((id) =>
        between(id, ["15:00", "16:00"]),
      );

      expect(
        draw("calendar-week", [long, ...early, ...late]).blocks,
      ).toStrictEqual({
        "9 Planetary": ["long", ...ids(early), ...ids(late)],
      });
    });

    it("puts an event of two groups in the first one's block alone", () => {
      const both = crowd(3, "b", ["Planetary", "Eclipse"]);
      const signs = crowd(2, "s", ["Eclipse"]);

      expect(draw("calendar-week", [...both, ...signs])).toStrictEqual({
        alone: [],
        blocks: { "2 Eclipse": ids(signs), "3 Planetary": ids(both) },
      });
    });

    it("takes the first group in the order the group tree has them", () => {
      const both = crowd(3, "b", ["Planetary", "Eclipse"]);
      const signs = crowd(2, "s", ["Eclipse"]);

      expect(
        draw(
          "calendar-week",
          [...both, ...signs],
          ["event-type-eclipse", "event-type-planetary"],
        ),
      ).toStrictEqual({
        alone: [],
        blocks: { "5 Eclipse": [...ids(both), ...ids(signs)] },
      });
    });

    it("counts a long event's start block among those side by side", () => {
      const long = createRecord(
        "long",
        "2026-03-04T10:00:00Z",
        "2026-03-06T10:00:00Z",
        ["Planetary"],
      );
      const events = crowd(4);

      expect(draw("calendar-week", [long, ...events]).blocks).toStrictEqual({
        "5 Planetary": [...ids(events), "edge:start:long"],
      });
    });
  });

  describe("where a day is crowded", () => {
    it("draws no block for twelve events side by side", () => {
      const events = crowd(12);

      expect(draw("calendar-day", events)).toStrictEqual({
        alone: ids(events),
        blocks: {},
      });
    });

    it("draws a block for thirteen", () => {
      const events = crowd(13);

      expect(draw("calendar-day", events)).toStrictEqual({
        alone: [],
        blocks: { "13 Planetary": ids(events) },
      });
    });
  });

  it("merges the events of each Event Type into a block of its own", () => {
    const aspects = crowd(3, "a", ["Planetary"]);
    const signs = crowd(2, "s", ["Eclipse"]);

    expect(draw("calendar-week", [...aspects, ...signs]).blocks).toStrictEqual({
      "2 Eclipse": ids(signs),
      "3 Planetary": ids(aspects),
    });
  });

  it("merges crowded events in a week, where the columns are narrow", () => {
    expect(shown("calendar-week")).toStrictEqual(["cluster:a"]);
  });

  it("leaves them in a day, which has room", () => {
    expect(shown("calendar-day")).toStrictEqual(["a", "b", "c", "d", "e"]);
  });

  it("merges on a phone as a week does, in any view", () => {
    expect(shown("calendar-day", { compact: true })).toStrictEqual([
      "cluster:a",
    ]);
  });

  it("merges nothing in a view that has its own overflow", () => {
    expect(shown("calendar-month")).toStrictEqual(["a", "b", "c", "d", "e"]);
  });

  it("opens a cluster that is clicked, growing it to fit its events, and closes it", () => {
    const { result } = renderHook(() => {
      const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

      return useLayoutCalendarClusters({
        anchor: ANCHOR,
        crowdingLimit: CROWDING_LIMITS.week,
        events: EVENTS,
        grouping: GROUPING,
        layout: "calendar-week",
        opening: {
          expanded,
          groups: null,
          toggle: (place, id) => {
            setExpanded((previous) =>
              setOpenAt(
                previous,
                `${place}${id}`,
                !isOpenAt(previous, place, id),
              ),
            );
          },
        },
        timeZone: "UTC",
      });
    });

    act(() => {
      result.current.handleEventClick({ eventId: "cluster:a" } as never);
    });

    expect(result.current.expanded.has("cluster:a")).toBe(true);
    expect(result.current.events.map((merged) => merged.id)).toStrictEqual([
      "cluster:a",
    ]);
    expect(result.current.events[0]?.durationMinutes).toBe(30);
    expect(
      (result.current.events[0]?.end.getTime() ?? 0) -
        (result.current.events[0]?.start.getTime() ?? 0),
    ).toBeGreaterThan(30 * 60_000);

    act(() => {
      result.current.handleEventClick({ eventId: "a" } as never);
    });

    expect(result.current.expanded.size).toBe(1);

    act(() => {
      result.current.handleEventClick({ eventId: "cluster:a" } as never);
    });

    expect(result.current.expanded.size).toBe(0);
    expect(result.current.events.map((merged) => merged.id)).toStrictEqual([
      "cluster:a",
    ]);
  });

  it("marks where a long event starts and ends on its days in a week", () => {
    const long = event(
      "long",
      new Date(Date.UTC(2026, 2, 3, 8)),
      new Date(Date.UTC(2026, 2, 6, 20)),
    );
    const { result } = render("calendar-week", [long]);

    expect(result.current.events.map((merged) => merged.id)).toStrictEqual([
      "edge:start:long",
      "edge:end:long",
    ]);
    expect(result.current.origins.get("edge:end:long")).toBe(long);
  });

  it("marks no edges in a view that has no hours", () => {
    const long = event(
      "long",
      new Date(Date.UTC(2026, 2, 3, 8)),
      new Date(Date.UTC(2026, 2, 6, 20)),
    );
    const { result } = render("calendar-month", [long]);

    expect(result.current.events).toStrictEqual([long]);
  });
});
