import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../../../calendar-frame/events-api.constants";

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
    const event = {
      ...createRecord("neptune", "2026-03-04T10:00:00Z"),
      durationMinutes: Infinity,
    };
    const listIds = (open: Parameters<typeof listTimingPicks>[0]): string[] =>
      listTimingPicks(open).map(({ id }) => id);

    expect(listIds({ ...event, end: OPEN_END })).toStrictEqual([
      "start-day",
      "start-weekday",
      "start-hour",
    ]);
    expect(listIds({ ...event, start: OPEN_START })).toStrictEqual(["end-day"]);
  });
});
