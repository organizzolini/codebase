import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useShownBars } from "./use-shown-bars";

import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

const BARS: GanttEvent<TimelineBar>[] = [
  {
    end: new Date(1),
    id: "a",
    resourceId: "row",
    start: new Date(0),
    title: "a",
  },
];

describe(useShownBars, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useShownBars(null, { bars: BARS, resources: [] }),
    );

    expect(result.current).toStrictEqual({ shownBars: BARS });
  });

  it("shows every bar until the rows are measured", () => {
    const { result } = renderHook(() =>
      useShownBars(document.createElement("div"), {
        bars: BARS,
        resources: [],
      }),
    );

    expect(result.current.shownBars).toStrictEqual(BARS);
  });
});
