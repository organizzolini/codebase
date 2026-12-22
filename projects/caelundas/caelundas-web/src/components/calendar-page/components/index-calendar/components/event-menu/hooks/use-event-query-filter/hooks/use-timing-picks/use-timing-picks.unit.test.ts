import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { useTimingPicks } from "./use-timing-picks";

describe(useTimingPicks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimingPicks());

    expect(result.current).toStrictEqual({
      listTimingPicks: expect.any(Function),
    });
  });

  it("offers no pick for an open edge or its length", () => {
    const { listTimingPicks } = renderHook(() => useTimingPicks()).result
      .current;
    const event = createRecord("neptune", "2026-03-04T10:00:00Z");
    const listIds = (open: Parameters<typeof listTimingPicks>[0]): string[] =>
      listTimingPicks(open).map(({ id }) => id);

    expect(
      listIds({ ...event, durationMinutes: null, end: null }),
    ).toStrictEqual(["start-day", "start-weekday", "start-hour"]);
    expect(
      listIds({ ...event, durationMinutes: null, start: null }),
    ).toStrictEqual(["end-day"]);
  });
});
