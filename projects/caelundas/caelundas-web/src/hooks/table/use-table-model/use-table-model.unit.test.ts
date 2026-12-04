import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableModel } from "./use-table-model";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

const { toTableRows } = renderHook(() => useTableModel()).result.current;

function group(
  id: string,
  options: Readonly<{
    children?: EventGroupNode[];
    events?: CalendarEventRecord[];
  }>,
): EventGroupNode {
  const events = options.events ?? [];

  return {
    children: options.children ?? [],
    count: events.length,
    events,
    id,
    key: id,
    label: id,
    level: 0,
    path: [id],
  };
}

function record(id: string, start: string): CalendarEventRecord {
  const at = new Date(start);

  return {
    color: null,
    durationMinutes: 0,
    end: new Date(at.getTime() + 3_600_000),
    groups: [],
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [
      { depth: 0, id: "aspect", name: "Aspect", path: "Aspect" },
      { depth: 1, id: "simple", name: "Simple", path: "Aspect / Simple" },
      {
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Simple / Major",
      },
    ],
    timezone: "UTC",
  };
}

describe(useTableModel, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableModel());

    expect(result.current).toStrictEqual({
      createRowColors: expect.any(Function) as unknown,
      toTableRows: expect.any(Function) as unknown,
    });
  });

  describe(toTableRows, () => {
    const early = record("early", "2026-03-01T10:00:00.000Z");
    const late = record("late", "2026-03-09T10:00:00.000Z");

    it("lists the events by start when there are no groups", () => {
      const rows = toTableRows([], [late, early], { expanded: new Set() });

      expect(rows.map((row) => row.id)).toStrictEqual(["early", "late"]);
      expect(rows.every((row) => row.kind === "event" && row.depth === 0)).toBe(
        true,
      );
    });

    it("lists each group, then its events one deeper", () => {
      const rows = toTableRows(
        [group("a", { events: [early] }), group("b", { events: [late] })],
        [early, late],
        { expanded: new Set(["a", "b"]) },
      );

      expect(rows.map((row) => [row.kind, row.depth, row.id])).toStrictEqual([
        ["group", 0, "a"],
        ["event", 1, "a|early"],
        ["group", 0, "b"],
        ["event", 1, "b|late"],
      ]);
    });

    it("lists the sub-groups of a group, depth first, in order", () => {
      const rows = toTableRows(
        [
          group("a", {
            children: [
              group("a1", { events: [early] }),
              group("a2", { events: [late] }),
            ],
          }),
        ],
        [early, late],
        { expanded: new Set(["a", "a1", "a2"]) },
      );

      expect(rows.map((row) => row.id)).toStrictEqual([
        "a",
        "a1",
        "a1|early",
        "a2",
        "a2|late",
      ]);
      expect(rows.map((row) => row.depth)).toStrictEqual([0, 1, 2, 1, 2]);
    });

    it("adds only the header of a group that is not open, and no row beneath it", () => {
      const rows = toTableRows(
        [group("a", { events: [early] }), group("b", { events: [late] })],
        [early, late],
        { expanded: new Set(["b"]) },
      );

      expect(rows.map((row) => row.id)).toStrictEqual(["a", "b", "b|late"]);
      expect(rows[0]).toMatchObject({ expanded: false, kind: "group" });
    });
  });
});
