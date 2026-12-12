import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutTimelineLanes } from "./use-layout-timeline-lanes";

import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

const HOUR = 3_600_000;
const RESOURCES: GanttResource[] = [{ children: [], id: "row", title: "Mars" }];

/**
 * A marker in the row, at an hour.
 */
function marker(id: string, hour: number): GanttEvent<TimelineBar> {
  const at = new Date(hour * HOUR);

  return { end: at, id, resourceId: "row", start: at, title: id };
}

describe(useLayoutTimelineLanes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineLanes(RESOURCES, [], { scale: "month", span: HOUR }),
    );

    expect(result.current).toStrictEqual({ bars: [], resources: RESOURCES });
  });

  it("puts markers a span apart in one lane", () => {
    const { result } = renderHook(() =>
      useLayoutTimelineLanes(RESOURCES, [marker("a", 0), marker("b", 2)], {
        scale: "month",
        span: HOUR,
      }),
    );

    expect(result.current.bars.map((bar) => bar.resourceId)).toStrictEqual([
      "row",
      "row",
    ]);
  });

  it("holds a day's markers in their lane for their titles", () => {
    const bars = [marker("a", 0), marker("b", 2)];
    const { result } = renderHook(() =>
      useLayoutTimelineLanes(RESOURCES, bars, { scale: "day", span: HOUR }),
    );

    expect(result.current.bars.map((bar) => bar.resourceId)).toStrictEqual([
      "row",
      "row#1",
    ]);
  });

  it("keeps its layout across a rerender of the same bars", () => {
    const bars = [marker("a", 0)];
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineLanes(RESOURCES, bars, { scale: "day", span: HOUR }),
    );
    const first = result.current;

    rerender();

    expect(result.current.bars).toBe(first.bars);
    expect(result.current.resources).toBe(first.resources);
  });
});
