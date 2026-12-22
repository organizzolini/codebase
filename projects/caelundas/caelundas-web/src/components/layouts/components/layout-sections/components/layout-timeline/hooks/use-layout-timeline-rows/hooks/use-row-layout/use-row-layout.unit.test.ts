import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowLayout } from "./use-row-layout";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { GanttResource } from "@codebase/presentation";

const { toTimelineRows } = renderHook(() => useRowLayout()).result.current;

// Every group the tests draw is open, but for the one that names which are.
const EVERY_ID = new Set([
  "2026",
  "a",
  "big",
  "closed",
  "empty",
  "full",
  "lean",
  "lots",
  "moon",
  "none",
  "read",
  "sun",
]);

const NONE = new Set<string>();

/**
 * The titles of the rows the timeline draws for groups, each with the titles nested beneath it.
 */
function drawGroups(groups: LoadedGroup[]): {
  groups: ReadonlyMap<string, unknown>;
  rows: unknown[];
} {
  const drawn = toTimelineRows(
    { events: [], expanded: EVERY_ID, failed: NONE, groups, isGrouped: true },
    {},
  );

  return { groups: drawn.groups, rows: toTitles(drawn.resources) };
}

// The ids of the rows nested beneath a row, in the order drawn.
function idsBeneath(resource: GanttResource | undefined): string[] {
  return (resource?.children ?? []).map((child) => child.id);
}

/**
 * A group that holds events and no subgroups, with the events read so far, none when its first page is unread.
 */
function leaf(
  id: string,
  events: CalendarEventRecord[] | null,
  count = events?.length ?? 0,
): LoadedGroup {
  return {
    children: [],
    count,
    events:
      events === null
        ? null
        : {
            events,
            page: { count: 1, limit: 100, page: 1, total: events.length },
          },
    hasChildren: false,
    id,
    key: id,
    label: id,
    level: 0,
  };
}

/**
 * A group with subgroups: those read, or none read yet when `children` is null.
 */
function parent(id: string, children: LoadedGroup[] | null): LoadedGroup {
  return { ...leaf(id, null, 1), children, hasChildren: true };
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
    id: `event-${String(minute)}`,
    name: `Event ${String(minute)}`,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

/**
 * A row's title for a row with no rows nested, else the title keyed to its nested rows' titles.
 */
function toTitles(resources: readonly GanttResource[]): unknown[] {
  const titles: unknown[] = [];

  for (const resource of resources) {
    const nested = toTitles(resource.children ?? []);

    titles.push(
      nested.length === 0 ? resource.title : { [resource.title]: nested },
    );
  }

  return titles;
}

describe(useRowLayout, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowLayout());

    expect(result.current).toStrictEqual({
      toCountColumns: expect.any(Function),
      toTimelineRows: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender of the same inputs", () => {
    const { rerender, result } = renderHook(() => useRowLayout());
    const first = result.current;

    rerender();

    expect(result.current.toCountColumns).toBe(first.toCountColumns);
    expect(result.current.toTimelineRows).toBe(first.toTimelineRows);
  });

  describe(toTimelineRows, () => {
    it("makes a row for every group read, empty ones too, each with a row beneath to open into", () => {
      const { rows } = drawGroups([
        leaf("full", [record(0), record(1)]),
        leaf("empty", [], 0),
        parent("hollow", null),
      ]);

      expect(rows).toStrictEqual([
        { full: [""] },
        { empty: [""] },
        { hollow: [""] },
      ]);
    });

    it("draws a bar for each event of a leaf that was read, and none for a leaf that was not", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: [leaf("read", [record(0), record(1)]), leaf("closed", null)],
          isGrouped: true,
        },
        {},
      );

      expect(drawn.events.map((bar) => bar.resourceId)).toStrictEqual([
        "read:events",
        "read:events",
      ]);
    });

    it("draws no bar of a leaf once it is closed, though its events were kept", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: new Set(["open"]),
          failed: NONE,
          groups: [leaf("open", [record(0)]), leaf("shut", [record(1)])],
          isGrouped: true,
        },
        {},
      );

      expect(drawn.events.map((bar) => bar.resourceId)).toStrictEqual([
        "open:events",
      ]);
    });

    it("counts a group by its own count, not the events read", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: [leaf("big", [record(0)], 400)],
          isGrouped: true,
        },
        {},
      );

      expect(drawn.counts.get("big")).toBe(400);
    });

    it("nests the subgroups read under their group", () => {
      const { rows } = drawGroups([parent("moon", [leaf("sun", [record(0)])])]);

      expect(rows).toStrictEqual([{ moon: [{ sun: [""] }] }]);
    });

    it("keeps a derived field's row and flags the group with no value as a fallback", () => {
      const none: LoadedGroup = {
        ...leaf("none", [record(0)]),
        key: null,
        label: "No Year",
      };
      const { groups, rows } = drawGroups([leaf("2026", [record(0)]), none]);

      expect(rows).toStrictEqual([{ 2026: [""] }, { "No Year": [""] }]);
      expect([...groups.values()]).toStrictEqual([
        expect.objectContaining({ fallback: false, key: "2026" }),
        expect.objectContaining({ fallback: true, key: null }),
      ]);
    });

    it("colors the bars of a group by the color it is given", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: [leaf("a", [record(0)])],
          isGrouped: true,
        },
        { colorOf: () => "#123456" },
      );

      expect(drawn.events[0]?.color).toBe("#123456");
    });

    it("draws no row while the groups are unread", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: null,
          isGrouped: true,
        },
        {},
      );

      expect(drawn.resources).toStrictEqual([]);
    });

    it("lists every event on one row when ungrouped", () => {
      const rows = toTimelineRows(
        {
          events: [record(0)],
          expanded: EVERY_ID,
          failed: NONE,
          groups: null,
          isGrouped: false,
        },
        {},
      );

      expect(rows.resources).toHaveLength(1);
      expect(rows.events).toHaveLength(1);
    });

    it("draws three placeholder rows beneath an open group whose subgroups are unread, in place of its blank row", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: [parent("moon", null)],
          isGrouped: true,
        },
        {},
      );

      expect(idsBeneath(drawn.resources[0])).toStrictEqual([
        "moon:placeholder:0",
        "moon:placeholder:1",
        "moon:placeholder:2",
      ]);
    });

    it("draws a placeholder row for each event an open leaf has unread, up to five", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: [leaf("lean", null, 2), leaf("lots", null, 9)],
          isGrouped: true,
        },
        {},
      );

      expect(idsBeneath(drawn.resources[0])).toStrictEqual([
        "lean:placeholder:0",
        "lean:placeholder:1",
      ]);
      expect(idsBeneath(drawn.resources[1])).toHaveLength(5);
    });

    it("keeps a closed group's one blank row under the id it had", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: new Set<string>(),
          failed: NONE,
          groups: [parent("moon", null), leaf("lean", null, 2)],
          isGrouped: true,
        },
        {},
      );

      expect(idsBeneath(drawn.resources[0])).toStrictEqual(["moon:children"]);
      expect(idsBeneath(drawn.resources[1])).toStrictEqual(["lean:events"]);
    });

    it("keeps a failed group's blank row, while another open group still shows placeholders", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: new Set(["moon"]),
          groups: [parent("moon", null), parent("sun", null)],
          isGrouped: true,
        },
        {},
      );

      expect(idsBeneath(drawn.resources[0])).toStrictEqual(["moon:children"]);
      expect(idsBeneath(drawn.resources[1])).toStrictEqual([
        "sun:placeholder:0",
        "sun:placeholder:1",
        "sun:placeholder:2",
      ]);
    });

    it("marks each placeholder row, with no count, bar or group of its own", () => {
      const drawn = toTimelineRows(
        {
          events: [],
          expanded: EVERY_ID,
          failed: NONE,
          groups: [leaf("lean", null, 1)],
          isGrouped: true,
        },
        {},
      );

      expect([...drawn.placeholders]).toStrictEqual(["lean:placeholder:0"]);
      expect(drawn.counts.has("lean:placeholder:0")).toBe(false);
      expect(drawn.groups.has("lean:placeholder:0")).toBe(false);
      expect(drawn.events).toStrictEqual([]);
    });
  });
});
