import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useBuildEventGroups } from "../../../../../../query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups";

import { useRowLayout } from "./use-row-layout";

import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
import type { GanttResource } from "@codebase/presentation";

const replaced = vi.hoisted(() => ({
  getEventLabel: undefined as
    | ((event: CalendarEventRecord) => EventLabel)
    | undefined,
}));

vi.mock(
  import("../../../../../../events/use-event-label/use-event-label"),
  async (importOriginal) => {
    const original = await importOriginal();

    return {
      ...original,
      useEventLabel: () => {
        const real = original.useEventLabel();

        return {
          ...real,
          getEventLabel: replaced.getEventLabel ?? real.getEventLabel,
        };
      },
    };
  },
);

// Events can only build groups that hold some, so a group with none is handed the timeline by the tree builder.
vi.mock(
  import("../../../../../../query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups"),
  async (importOriginal) => {
    const original = await importOriginal();
    const build = vi.fn(original.useBuildEventGroups().buildEventGroups);

    return {
      ...original,
      useBuildEventGroups: () => ({ buildEventGroups: build }),
    };
  },
);

const { toTimelineRows } = renderHook(() => useRowLayout()).result.current;

const { buildEventGroups } = renderHook(() => useBuildEventGroups()).result
  .current;

/**
 * The titles of the rows the timeline draws for a tree, each with the titles nested beneath it.
 */
function drawTree(tree: EventGroupNode[]): {
  groups: ReadonlyMap<string, unknown>;
  rows: unknown[];
} {
  vi.mocked(buildEventGroups).mockReturnValueOnce(tree);

  const drawn = toTimelineRows([record(0)], [{ field: "year" }], {
    fields: [],
  });

  return { groups: drawn.groups, rows: toTitles(drawn.resources) };
}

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
  path: readonly string[] = [id],
): EventGroupNode {
  return {
    children,
    count: events.length,
    events,
    id,
    key: id,
    label: id,
    level: 0,
    path,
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
  afterEach(() => {
    replaced.getEventLabel = undefined;
  });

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

  it("draws bars titled by a changed getEventLabel after a rerender", () => {
    const { rerender, result } = renderHook(() => useRowLayout());
    const first = result.current.toTimelineRows;

    expect(first([record(0)], [], { fields: [] }).events[0]?.title).toBe(
      "Event 0",
    );

    replaced.getEventLabel = () => ({
      details: undefined,
      glyphs: "glyphs",
      name: "name",
    });
    rerender();

    expect(result.current.toTimelineRows).not.toBe(first);
    expect(
      result.current.toTimelineRows([record(0)], [], { fields: [] }).events[0]
        ?.title,
    ).toBe("glyphs");
  });

  describe(toTimelineRows, () => {
    it("makes a row for every group, empty ones too, always", () => {
      const { titles } = listRowTitles();

      expect(titles).toStrictEqual(["full", "empty", "hollow"]);
    });

    it("draws no row for a tag not ticked between a root and the ticked tags beneath it", () => {
      const sun = node("sun", [record(0)], [], ["Moon", "Sun"]);
      const mercury = node("mercury", [record(0)], [], ["Planet", "Mercury"]);
      const { rows } = drawTree([node("aries", [record(0)], [sun, mercury])]);

      expect(rows).toStrictEqual([
        { aries: [{ sun: [""] }, { mercury: [""] }] },
      ]);
    });

    it("nests a tag ticked beneath another ticked tag under it", () => {
      const sun = node("sun", [record(0)], [], ["Moon", "Sun"]);
      const moon = node("moon", [record(0)], [sun], ["Moon"]);
      const { rows } = drawTree([moon]);

      expect(rows).toStrictEqual([{ moon: [{ sun: [""] }] }]);
    });

    it("keeps a derived field's row and flags the group with no value as a fallback", () => {
      const none: EventGroupNode = {
        ...node("none", [record(0)]),
        key: null,
        label: "No Year",
        path: ["No Year"],
      };
      const { groups, rows } = drawTree([node("2026", [record(0)]), none]);

      expect(rows).toStrictEqual([{ 2026: [""] }, { "No Year": [""] }]);
      expect([...groups.values()]).toStrictEqual([
        expect.objectContaining({ fallback: false, key: "2026" }),
        expect.objectContaining({ fallback: true, key: null }),
      ]);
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
