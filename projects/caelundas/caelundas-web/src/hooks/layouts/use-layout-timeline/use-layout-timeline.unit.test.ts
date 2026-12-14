import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useLayoutOpen } from "../use-layout-group-expansion/hooks/use-layout-open/use-layout-open";

import { useLayoutTimeline } from "./use-layout-timeline";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseLayoutTimelineOptions } from "./use-layout-timeline.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENTS: CalendarEventRecord[] = ["a", "b"].map((id) => ({
  color: null,
  durationMinutes: 0,
  end: AT,
  groups: [],
  id,
  name: `Event ${id}`,
  note: "",
  start: AT,
  tags: [],
  timezone: "UTC",
}));
const OPTIONS: UseLayoutTimelineOptions = {
  compact: false,
  events: EVENTS,
  grouping: [],
  scale: "month",
  timeZone: "UTC",
};

describe(useLayoutTimeline, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutTimeline(OPTIONS, { groups: null, open: useLayoutOpen() }),
    );

    expect(result.current).toStrictEqual({
      columns: expect.any(Array) as unknown[],
      dialog: expect.anything(),
      groups: expect.any(Object) as object,
      handleEventClick: expect.any(Function) as () => void,
      handleZoomChange: expect.any(Function) as () => void,
      resources: expect.any(Array) as unknown[],
      setContainer: expect.any(Function) as () => void,
      shownBars: expect.any(Array) as unknown[],
      treePanel: expect.any(Object) as object,
      treeStyle: expect.any(Object) as object,
      zoom: 1,
      zoomRange: expect.any(Object) as object,
    });
  });

  it("clusters the markers of one row and draws the one row of an ungrouped timeline", () => {
    const { result } = renderHook(() =>
      useLayoutTimeline(OPTIONS, { groups: null, open: useLayoutOpen() }),
    );

    expect(result.current.resources.map((row) => row.title)).toStrictEqual([
      "All events",
    ]);
    expect(result.current.shownBars).toHaveLength(1);
    expect(result.current.shownBars[0]?.data?.records).toHaveLength(2);
  });

  it("keeps the markers apart at a day zoomed in", () => {
    const { result } = renderHook(() =>
      useLayoutTimeline(
        { ...OPTIONS, scale: "day" },
        { groups: null, open: useLayoutOpen() },
      ),
    );

    expect(result.current.zoomRange.max).toBe(15);
  });

  it("keeps what it gives across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutTimeline(OPTIONS, { groups: null, open: useLayoutOpen() }),
    );
    const first = result.current;

    rerender();

    expect(result.current.columns).toBe(first.columns);
    expect(result.current.resources).toBe(first.resources);
    expect(result.current.shownBars).toBe(first.shownBars);
    expect(result.current.treePanel).toBe(first.treePanel);
    expect(result.current.handleZoomChange).toBe(first.handleZoomChange);
  });

  it("measures the rows in view once for a body, however often it draws again", () => {
    const observers = vi.fn();

    vi.stubGlobal(
      "ResizeObserver",
      class {
        public constructor() {
          observers();
        }
        public disconnect = vi.fn();

        public observe = vi.fn();
      },
    );
    const { rerender, result } = renderHook(() =>
      useLayoutTimeline(OPTIONS, { groups: null, open: useLayoutOpen() }),
    );

    act(() => {
      result.current.setContainer(document.createElement("div"));
    });
    const measured = observers.mock.calls.length;

    rerender();
    rerender();

    expect(observers).toHaveBeenCalledTimes(measured);
  });

  it("keeps its handlers across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutTimeline(OPTIONS, { groups: null, open: useLayoutOpen() }),
    );
    const first = result.current;

    rerender();

    expect(result.current.handleEventClick).toBe(first.handleEventClick);
    expect(result.current.groups.onCollapsedGroupsChange).toBe(
      first.groups.onCollapsedGroupsChange,
    );
    expect(result.current.dialog).toBe(first.dialog);
    expect(result.current.groups.renderResourceLabel).toBe(
      first.groups.renderResourceLabel,
    );
  });
});
