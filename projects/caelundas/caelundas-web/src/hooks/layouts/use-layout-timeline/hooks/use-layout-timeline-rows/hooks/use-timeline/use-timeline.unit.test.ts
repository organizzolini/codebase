import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useBuildEventGroups } from "../../../../../../group-strip/use-event-group-tree/hooks/use-build-event-groups/use-build-event-groups";

import { useTimeline } from "./use-timeline";

import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// Events can only build groups that hold some, so a group with none is handed the timeline by the tree builder.
vi.mock(
  import("../../../../../../group-strip/use-event-group-tree/hooks/use-build-event-groups/use-build-event-groups"),
  async (importOriginal) => {
    const original = await importOriginal();
    const build = vi.fn(original.useBuildEventGroups().buildEventGroups);

    return {
      ...original,
      useBuildEventGroups: () => ({ buildEventGroups: build }),
    };
  },
);

const { toTimelineRows } = renderHook(() => useTimeline()).result.current;

const { buildEventGroups } = renderHook(() => useBuildEventGroups()).result
  .current;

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

describe(useTimeline, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimeline());

    expect(result.current).toStrictEqual({
      toCountColumns: expect.any(Function),
      toTimelineRows: expect.any(Function),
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
