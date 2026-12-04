import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventGroups } from "../../query/use-event-groups/use-event-groups";

import { useTimelineRows } from "./use-timeline-rows";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
const { buildEventGroups } = renderHook(() => useEventGroups()).result.current;

const { toTimelineRows } = renderHook(() => useTimelineRows()).result.current;

// Events can only build groups that hold some, so a group with none is handed the timeline by the tree builder.
vi.mock(
  import("../../query/use-event-groups/use-event-groups"),
  async (importOriginal) => {
    const original = await importOriginal();
    const buildEventGroups = vi.fn();

    return {
      ...original,
      useEventGroups: () => {
        const result = original.useEventGroups();

        if (buildEventGroups.getMockImplementation() === undefined) {
          buildEventGroups.mockImplementation(result.buildEventGroups);
        }

        return { ...result, buildEventGroups };
      },
    };
  },
);

/**
 * The timeline's rows for a tree with empty groups among it, as the titles of the rows read.
 */
function listRowTitles(): {
  bars: number;
  counts: number[];
  titles: string[];
} {
  vi.mocked(buildEventGroups).mockReturnValueOnce([
    node("full", [record(0), record(1)]),
    node("empty", []),
    node("hollow", [], [node("hollow-a", []), node("hollow-b", [])]),
  ]);

  const rows = toTimelineRows([record(0), record(1)], [{ field: "year" }], {
    fields: [],
  });
  const titles: string[] = [];

  for (const resource of rows.resources) {
    titles.push(resource.title);
  }

  return {
    bars: rows.events.length,
    counts: [...rows.counts.values()],
    titles,
  };
}

/**
 * A group of the tree, with the events it holds and its subgroups.
 */
function node(
  id: string,
  events: CalendarEventRecord[],
  children: EventGroupNode[] = [],
): EventGroupNode {
  return {
    children,
    count: events.length,
    events,
    id,
    key: id,
    label: id,
    level: 0,
    path: [id],
  };
}

/**
 * An event at a minute of an hour.
 */
function record(minute: number): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, 4, 0, minute));

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    groups: [],
    id: `event-${String(minute)}`,
    name: `Event ${String(minute)}`,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

describe(useTimelineRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimelineRows());

    expect(result.current).toStrictEqual({
      toTimelineRows: expect.any(Function) as unknown,
    });
  });

  describe(toTimelineRows, () => {
    it("makes a row for every group, empty ones too, always", () => {
      const { titles } = listRowTitles();

      expect(titles).toStrictEqual(["full", "empty", "hollow"]);
    });

    it("lists every event on one row when ungrouped", () => {
      const rows = toTimelineRows([record(0)], [], {
        fields: [],
      });

      expect(rows.resources).toHaveLength(1);
      expect(rows.events).toHaveLength(1);
    });
  });
});
