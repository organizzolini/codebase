import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTimelineEvents } from "./use-timeline-events";

import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { GanttResource } from "@codebase/presentation";

/**
 * A group with the events it holds and nothing beneath it.
 */
function node(id: string, events: CalendarEventRecord[]): EventGroupNode {
  return {
    children: [],
    count: events.length,
    events,
    id,
    key: id,
    label: id.toUpperCase(),
    level: 0,
    path: [id],
  };
}

/**
 * An event at the start of an hour.
 */
function record(color: null | string): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, 4, 0, 0));

  return {
    color,
    durationMinutes: 0,
    end: at,
    groups: [],
    id: "event-0",
    name: "Event 0",
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

describe(useTimelineEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimelineEvents());

    expect(result.current).toStrictEqual({
      addEventsRow: expect.any(Function),
      placeGroupRow: expect.any(Function),
      toGanttEvent: expect.any(Function),
      toPending: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useTimelineEvents());
    const first = result.current;

    rerender();

    expect(result.current.addEventsRow).toBe(first.addEventsRow);
    expect(result.current.placeGroupRow).toBe(first.placeGroupRow);
    expect(result.current.toGanttEvent).toBe(first.toGanttEvent);
    expect(result.current.toPending).toBe(first.toPending);
  });

  it("adds an untitled events row beneath a row", () => {
    const { addEventsRow } = renderHook(() => useTimelineEvents()).result
      .current;
    const children: GanttResource[] = [];

    expect(addEventsRow({ children, id: "a" })).toStrictEqual({
      id: "a:events",
    });
    expect(children).toStrictEqual([
      { children: [], id: "a:events", title: "" },
    ]);
  });

  it("adds a group's row under its parent, noting its count and group", () => {
    const { placeGroupRow } = renderHook(() => useTimelineEvents()).result
      .current;
    const children: GanttResource[] = [];
    const layout = {
      colors: new Map([["a", "#fff"]]),
      counts: new Map<string, number>(),
      groups: new Map(),
    };

    placeGroupRow(
      { node: node("a", [record(null)]), parent: { children, id: "" } },
      layout,
    );

    expect(children).toStrictEqual([{ children: [], id: "a", title: "A" }]);
    expect(layout.counts.get("a")).toBe(1);
    expect(layout.groups.get("a")).toStrictEqual({
      color: "#fff",
      fallback: false,
      key: "a",
      level: 0,
    });
  });

  it("draws an event read-only in its row, colored when the data colors it", () => {
    const { toGanttEvent } = renderHook(() => useTimelineEvents()).result
      .current;
    const label = { details: undefined, glyphs: "G", name: "N" };

    expect(toGanttEvent(record(null), "row", label)).toMatchObject({
      id: "row|event-0",
      readOnly: true,
      resourceId: "row",
      title: "G",
    });
    expect(toGanttEvent(record(null), "row", label)).not.toHaveProperty(
      "color",
    );
    expect(toGanttEvent(record("#abc"), "row", label)).toHaveProperty(
      "color",
      "#abc",
    );
  });

  it("lists the groups last first, each under the parent", () => {
    const { toPending } = renderHook(() => useTimelineEvents()).result.current;
    const parent = { children: [], id: "" };

    expect(
      toPending([node("a", []), node("b", [])], parent).map(
        (group) => group.node.id,
      ),
    ).toStrictEqual(["b", "a"]);
  });
});
