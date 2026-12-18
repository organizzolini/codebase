import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import {
  isOpenAt,
  setOpenAt,
} from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-open-query/open-places.utilities";

import { useLayoutCalendarClusters } from "./use-layout-calendar-clusters";
import { CLUSTER_TUNING } from "./use-layout-calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { LayoutName } from "../../../../../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutCalendarClustersProperties } from "./use-layout-calendar-clusters.types";

const NO_FIELDS: UseLayoutCalendarClustersProperties["fields"] = [];

function event(
  id: string,
  start: Date,
  end: Date = start,
): CalendarEventRecord {
  return {
    color: null,
    durationMinutes: Math.round((end.getTime() - start.getTime()) / 60_000),
    end,
    groups: [],
    id,
    name: id,
    note: id,
    start,
    tags: [],
    timezone: "UTC",
  };
}

const at = (id: string, minute: number): CalendarEventRecord =>
  event(id, new Date(Date.UTC(2026, 2, 4, 10, minute)));

// Three events within ten minutes of the first, on 4 March.
const EVENTS = [at("a", 0), at("b", 5), at("c", 10)];
const ANCHOR = new Date(Date.UTC(2026, 2, 4));
const GROUPING: [] = [];
const OPENING = { expanded: new Set<string>(), toggle: (): void => {} };

function pickTuning(
  layout: LayoutName,
  compact: boolean,
): (typeof CLUSTER_TUNING)[keyof typeof CLUSTER_TUNING] | undefined {
  if (layout === "month") {
    return undefined;
  }

  return layout === "day" && !compact
    ? CLUSTER_TUNING.day
    : CLUSTER_TUNING.week;
}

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
      fields: NO_FIELDS,
      grouping: [],
      layout,
      opening: OPENING,
      timeZone: "UTC",
      // The scale hooks give these: the month merges nothing, a phone's day merges as a week.
      tuning: pickTuning(layout, overrides.compact === true),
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
        events: [],
        fields: NO_FIELDS,
        grouping: [],
        layout: "week",
        opening: OPENING,
        timeZone: "UTC",
        tuning: CLUSTER_TUNING.week,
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
        events: EVENTS,
        fields: NO_FIELDS,
        grouping: GROUPING,
        layout: "week",
        opening: OPENING,
        timeZone: "UTC",
        tuning: CLUSTER_TUNING.week,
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

  describe("by the groups of the first level", () => {
    const rooted = (
      id: string,
      minute: number,
      roots: string[],
    ): CalendarEventRecord => ({
      ...createRecord(
        id,
        new Date(Date.UTC(2026, 2, 4, 10, minute)).toISOString(),
        undefined,
        roots,
      ),
    });
    const render = (
      events: readonly CalendarEventRecord[],
    ): ReturnType<typeof useLayoutCalendarClusters> =>
      renderHook(() =>
        useLayoutCalendarClusters({
          anchor: ANCHOR,
          events,
          fields: NO_FIELDS,
          grouping: [{ field: "tag:*", tags: ["Aspect", "Sign"] }],
          layout: "week",
          opening: OPENING,
          timeZone: "UTC",
          tuning: CLUSTER_TUNING.week,
        }),
      ).result.current;

    it("merges the events of each tag root into a block of its own", () => {
      const result = render([
        rooted("a", 0, ["Aspect"]),
        rooted("b", 5, ["Aspect"]),
        rooted("c", 0, ["Sign"]),
        rooted("d", 5, ["Sign"]),
      ]);

      expect(
        [...result.groups.values()].map((group) => group.label),
      ).toStrictEqual(["Aspect", "Sign"]);
      expect(result.events).toHaveLength(2);
    });

    it("clusters an event under two roots in the block of each", () => {
      const result = render([
        rooted("a", 0, ["Aspect", "Sign"]),
        rooted("b", 5, ["Aspect", "Sign"]),
      ]);

      expect(
        [...result.groups.values()].map((group) => group.label),
      ).toStrictEqual(["Aspect", "Sign"]);
      expect(
        [...result.members.values()].map((members) =>
          members.map((member) => member.id),
        ),
      ).toStrictEqual([
        ["a", "b"],
        ["a", "b"],
      ]);
      expect(new Set(result.events.map((merged) => merged.id)).size).toBe(2);
    });
  });

  it("merges close events in a week, where the columns are narrow", () => {
    expect(shown("week")).toStrictEqual(["cluster:a"]);
  });

  it("merges them only when more of them crowd a day, which has room", () => {
    expect(shown("day")).toStrictEqual(["a", "b", "c"]);
  });

  it("merges on a phone as a week does, in any view", () => {
    expect(shown("day", { compact: true })).toStrictEqual(["cluster:a"]);
  });

  it("merges nothing in a view that has its own overflow", () => {
    expect(shown("month")).toStrictEqual(["a", "b", "c"]);
  });

  it("opens a cluster that is clicked, growing it to fit its events, and closes it", () => {
    const { result } = renderHook(() => {
      const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

      return useLayoutCalendarClusters({
        anchor: ANCHOR,
        events: EVENTS,
        fields: NO_FIELDS,
        grouping: GROUPING,
        layout: "week",
        opening: {
          expanded,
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
        tuning: CLUSTER_TUNING.week,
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
    const { result } = render("week", [long]);

    expect(result.current.events.map((merged) => merged.id)).toStrictEqual([
      "long",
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
    const { result } = render("month", [long]);

    expect(result.current.events).toStrictEqual([long]);
  });
});
