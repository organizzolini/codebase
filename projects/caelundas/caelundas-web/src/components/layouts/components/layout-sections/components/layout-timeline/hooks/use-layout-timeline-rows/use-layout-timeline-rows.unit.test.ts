import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutTimelineRows } from "./use-layout-timeline-rows";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENTS: CalendarEventRecord[] = ["a", "b"].map((id) => ({
  attributes: [],
  color: null,
  durationMinutes: 0,
  end: AT,
  groups: [],
  id,
  name: `Event ${id}`,
  note: "",
  start: AT,
  timezone: "UTC",
}));

// An open group whose subgroups are not read yet.
const UNREAD_PARENT: LoadedGroup = {
  children: null,
  count: 4,
  events: null,
  hasChildren: true,
  id: "moon",
  key: "moon",
  label: "Moon",
  level: 0,
};

describe(useLayoutTimelineRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineRows({
        events: EVENTS,
        expanded: new Set<string>(),
        failed: new Set<string>(),
        grouping: { levels: [] },
        groups: null,
      }),
    );

    expect(result.current).toStrictEqual({
      columns: expect.any(Array) as unknown[],
      rows: expect.objectContaining({ resources: expect.any(Array) }) as object,
      shown: null,
    });
  });

  it("draws every event in one row when not grouped, counting them", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineRows({
        events: EVENTS,
        expanded: new Set<string>(),
        failed: new Set<string>(),
        grouping: { levels: [] },
        groups: null,
      }),
    );

    expect(result.current.rows.resources.map((row) => row.title)).toStrictEqual(
      ["All events"],
    );
    expect(result.current.rows.events).toHaveLength(2);
    expect(result.current.rows.counts.get("all")).toBe(2);
  });

  it("draws placeholder rows for an open group still loading, and its blank row once it fails", () => {
    const options = {
      events: [],
      expanded: new Set(["moon"]),
      grouping: { levels: ["sign"] },
      groups: [UNREAD_PARENT],
    };
    const loading = renderHook(() =>
      useLayoutTimelineRows({ ...options, failed: new Set<string>() }),
    ).result.current.rows;
    const failed = renderHook(() =>
      useLayoutTimelineRows({ ...options, failed: new Set(["moon"]) }),
    ).result.current.rows;

    expect(loading.resources[0]?.children?.map((row) => row.id)).toStrictEqual([
      "moon:placeholder",
    ]);
    expect(failed.resources[0]?.children?.map((row) => row.id)).toStrictEqual([
      "moon:children",
    ]);
  });

  it("keeps its rows across a rerender of the same events", () => {
    const options = {
      events: EVENTS,
      expanded: new Set<string>(),
      failed: new Set<string>(),
      grouping: { levels: [] },
      groups: null,
    };
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineRows(options),
    );
    const first = result.current;

    rerender();

    expect(result.current.rows).toBe(first.rows);
    expect(result.current.columns).toBe(first.columns);
  });
});
