import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGanttEvents } from "./use-gantt-events";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { GanttResource } from "@codebase/presentation";

/**
 * A group that holds events and nothing beneath it, with the events read so far.
 */
function node(id: string, events: CalendarEventRecord[]): LoadedGroup {
  return {
    children: [],
    count: events.length,
    events: {
      events,
      page: { count: 1, limit: 100, page: 1, total: events.length },
    },
    hasChildren: false,
    id,
    key: id,
    label: id.toUpperCase(),
    level: 0,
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
    id: "event-0",
    name: "Event 0",
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

describe(useGanttEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGanttEvents());

    expect(result.current).toStrictEqual({
      placeGroupRow: expect.any(Function),
      readLeafEvents: expect.any(Function),
      toGanttEvent: expect.any(Function),
      toPending: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGanttEvents());
    const first = result.current;

    rerender();

    expect(result.current.placeGroupRow).toBe(first.placeGroupRow);
    expect(result.current.readLeafEvents).toBe(first.readLeafEvents);
    expect(result.current.toGanttEvent).toBe(first.toGanttEvent);
    expect(result.current.toPending).toBe(first.toPending);
  });

  it("adds a group's row under its parent, noting its count and group", () => {
    const { placeGroupRow } = renderHook(() => useGanttEvents()).result.current;
    const children: GanttResource[] = [];
    const layout = {
      colors: new Map([["a", "#fff"]]),
      counts: new Map<string, number>(),
      groups: new Map(),
      placeholders: new Set<string>(),
    };

    const placed = placeGroupRow(
      { group: node("a", [record(null)]), parent: { children, id: "" } },
      layout,
      null,
    );

    expect(placed.nestedId).toBe("a:events");
    expect(children).toStrictEqual([
      {
        children: [{ children: [], id: "a:events", title: "" }],
        id: "a",
        title: "A",
      },
    ]);
    expect(layout.counts.get("a")).toBe(1);
    expect(layout.groups.get("a")).toStrictEqual({
      color: "#fff",
      fallback: false,
      key: "a",
      level: 0,
    });
  });

  it("adds placeholder rows in place of the blank row while the contents are pending", () => {
    const { placeGroupRow } = renderHook(() => useGanttEvents()).result.current;
    const children: GanttResource[] = [];
    const layout = {
      colors: new Map<string, string>(),
      counts: new Map<string, number>(),
      groups: new Map(),
      placeholders: new Set<string>(),
    };
    const pending: LoadedGroup = { ...node("a", []), count: 2, events: null };

    placeGroupRow({ group: pending, parent: { children, id: "" } }, layout, {
      kind: "events",
    });

    expect(children).toStrictEqual([
      {
        children: [{ children: [], id: "a:placeholder", title: "" }],
        id: "a",
        title: "A",
      },
    ]);
    expect([...layout.placeholders]).toStrictEqual(["a:placeholder"]);
  });

  it("reads no event for a pending leaf, so its placeholder rows draw no bar", () => {
    const { placeGroupRow, readLeafEvents } = renderHook(() => useGanttEvents())
      .result.current;
    const children: GanttResource[] = [];
    const layout = {
      colors: new Map<string, string>(),
      counts: new Map<string, number>(),
      groups: new Map(),
      placeholders: new Set<string>(),
    };
    const pending: LoadedGroup = { ...node("a", []), count: 2, events: null };

    placeGroupRow({ group: pending, parent: { children, id: "" } }, layout, {
      kind: "events",
    });

    expect(readLeafEvents(pending, new Set(["a"]))).toStrictEqual([]);
  });

  it("reads the events of an open leaf only", () => {
    const { readLeafEvents } = renderHook(() => useGanttEvents()).result
      .current;
    const group = node("a", [record(null)]);

    expect(readLeafEvents(group, new Set(["a"]))).toHaveLength(1);
    expect(readLeafEvents(group, new Set())).toStrictEqual([]);
    expect(
      readLeafEvents({ ...group, events: null }, new Set(["a"])),
    ).toStrictEqual([]);
  });

  it("draws an event read-only in its row, colored when the data colors it", () => {
    const { toGanttEvent } = renderHook(() => useGanttEvents()).result.current;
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
    const { toPending } = renderHook(() => useGanttEvents()).result.current;
    const parent = { children: [], id: "" };

    expect(
      toPending([node("a", []), node("b", [])], parent).map(
        (pending) => pending.group.id,
      ),
    ).toStrictEqual(["b", "a"]);
  });

  it("draws open edges to the ends of the data", () => {
    const { toGanttEvent } = renderHook(() => useGanttEvents()).result.current;

    expect(
      toGanttEvent({ ...record(null), end: null, start: null }, "row", {
        details: undefined,
        glyphs: "",
        name: "",
      }),
    ).toMatchObject({
      end: new Date("2100-12-31T23:59:00Z"),
      start: new Date("1900-01-01T00:00:00Z"),
    });
  });
});
