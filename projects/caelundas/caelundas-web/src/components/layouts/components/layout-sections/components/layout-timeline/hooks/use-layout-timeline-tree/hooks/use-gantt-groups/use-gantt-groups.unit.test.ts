import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutOpen } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";

import { useGanttGroups } from "./use-gantt-groups";

import type { TimelineRows } from "../../../../layout-timeline.types";

const ROWS: TimelineRows = {
  counts: new Map(),
  events: [],
  groups: new Map([
    ["/0:a", { fallback: false, key: "a", level: 0 }],
    ["/0:b", { fallback: false, key: "b", level: 0 }],
  ]),
  placeholders: new Set(),
  resources: [
    {
      children: [{ children: [], id: "/0:a:events", title: "" }],
      id: "/0:a",
      title: "a",
    },
    {
      children: [{ children: [], id: "/0:b:events", title: "" }],
      id: "/0:b",
      title: "b",
    },
  ],
};

describe(useGanttGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGanttGroups(ROWS, { levels: [] }, useLayoutOpen()),
    );

    expect(result.current).toStrictEqual({
      collapsedGroups: expect.any(Array) as unknown[],
      onCollapsedGroupsChange: expect.any(Function) as () => void,
      renderResourceLabel: expect.any(Function) as () => void,
    });
  });

  it("opens no group at first, and follows the Gantt's toggles", () => {
    const { result } = renderHook(() =>
      useGanttGroups(ROWS, { levels: [] }, useLayoutOpen()),
    );

    expect(result.current.collapsedGroups).toStrictEqual(["/0:a", "/0:b"]);

    act(() => {
      result.current.onCollapsedGroupsChange(["/0:a"]);
    });

    expect(result.current.collapsedGroups).toStrictEqual(["/0:a"]);
  });

  it("opens no nested group at first", () => {
    const nested: TimelineRows = {
      counts: new Map(),
      events: [],
      groups: new Map([
        ["/0:a", { fallback: false, key: "a", level: 0 }],
        ["/0:a/1:x", { fallback: false, key: "x", level: 1 }],
        ["/0:b", { fallback: false, key: "b", level: 0 }],
      ]),
      placeholders: new Set(),
      resources: [
        {
          children: [
            {
              children: [{ children: [], id: "/0:a/1:x:events", title: "" }],
              id: "/0:a/1:x",
              title: "x",
            },
          ],
          id: "/0:a",
          title: "a",
        },
        { children: [], id: "/0:b", title: "b" },
      ],
    };
    const { result } = renderHook(() =>
      useGanttGroups(nested, { levels: [] }, useLayoutOpen()),
    );

    expect(result.current.collapsedGroups).toStrictEqual([
      "/0:a",
      "/0:a/1:x",
      "/0:b",
    ]);
  });

  it("lists nothing to close for a timeline with no groups", () => {
    const flat: TimelineRows = {
      counts: new Map(),
      events: [],
      groups: new Map(),
      placeholders: new Set(),
      resources: [{ id: "all", title: "All events" }],
    };
    const { result } = renderHook(() =>
      useGanttGroups(flat, { levels: [] }, useLayoutOpen()),
    );

    expect(result.current.collapsedGroups).toStrictEqual([]);
  });

  it("keeps its change handler and labels across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useGanttGroups(ROWS, { levels: [] }, useLayoutOpen()),
    );
    const first = result.current;

    rerender();

    expect(result.current.onCollapsedGroupsChange).toBe(
      first.onCollapsedGroupsChange,
    );
    expect(result.current.renderResourceLabel).toBe(first.renderResourceLabel);
  });
});
