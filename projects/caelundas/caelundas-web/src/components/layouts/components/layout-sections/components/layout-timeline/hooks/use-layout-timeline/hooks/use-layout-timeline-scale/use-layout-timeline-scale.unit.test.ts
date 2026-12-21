import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DAY_ZOOM, ZOOM } from "../../../../layout-timeline.constants";

import { useLayoutTimelineScale } from "./use-layout-timeline-scale";

import type { TimelineScale } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

describe(useLayoutTimelineScale, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutTimelineScale("month"));

    expect(result.current).toStrictEqual({
      handleZoomChange: expect.any(Function),
      zoom: 1,
      zoomRange: ZOOM,
    });
  });

  it("zooms a day further in than the coarser scales", () => {
    const day = renderHook(() => useLayoutTimelineScale("day"));
    const week = renderHook(() => useLayoutTimelineScale("week"));

    expect(day.result.current.zoomRange).toBe(DAY_ZOOM);
    expect(week.result.current.zoomRange).toBe(ZOOM);
  });

  it("holds the zoom it is given", () => {
    const { result } = renderHook(() => useLayoutTimelineScale("day"));

    act(() => {
      result.current.handleZoomChange(4);
    });

    expect(result.current.zoom).toBe(4);
  });

  it("starts another scale at rest", () => {
    let scale: TimelineScale = "day";
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineScale(scale),
    );

    act(() => {
      result.current.handleZoomChange(4);
    });
    scale = "week";
    rerender();

    expect(result.current.zoom).toBe(1);
  });

  it("keeps its zoom handler across a rerender of one scale", () => {
    const { rerender, result } = renderHook(() =>
      useLayoutTimelineScale("day"),
    );
    const { handleZoomChange } = result.current;

    rerender();

    expect(result.current.handleZoomChange).toBe(handleZoomChange);
  });
});
