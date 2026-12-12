import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutTimelineClusters } from "./use-layout-timeline-clusters";

import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

const MINUTE = 60_000;
const START = Date.parse("2026-03-04T00:00:00.000Z");

/**
 * A marker in one row, a number of minutes after the start.
 */
function marker(minute: number): GanttEvent<TimelineBar> {
  const at = new Date(START + minute * MINUTE);

  return {
    data: { names: [`m${String(minute)}`], records: [] },
    end: at,
    id: `m${String(minute)}`,
    resourceId: "row",
    start: at,
    title: "",
  };
}

describe(useLayoutTimelineClusters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineClusters([], { scale: "day", zoom: 1 }),
    );

    expect(result.current).toStrictEqual({ bars: [], span: 9 * MINUTE });
  });

  it("gathers markers closer than a marker's width into one", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineClusters([marker(0), marker(1)], {
        scale: "day",
        zoom: 1,
      }),
    );

    expect(result.current.bars).toHaveLength(1);
  });

  it("keeps markers apart once zoomed in", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineClusters([marker(0), marker(1)], {
        scale: "day",
        zoom: 15,
      }),
    );

    expect(result.current.bars).toHaveLength(2);
  });

  it("keeps its clusters across a rerender of the same bars", () => {
    const bars = [marker(0), marker(1)];
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineClusters(bars, { scale: "day", zoom: 1 }),
    );
    const first = result.current;

    rerender();

    expect(result.current.bars).toBe(first.bars);
  });
});
