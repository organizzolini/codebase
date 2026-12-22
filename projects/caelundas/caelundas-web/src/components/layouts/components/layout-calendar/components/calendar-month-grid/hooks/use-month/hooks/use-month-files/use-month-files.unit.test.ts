import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { useMonthFiles } from "./use-month-files";

describe(useMonthFiles, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMonthFiles());

    expect(result.current).toStrictEqual({
      clampDays: expect.any(Function),
      fileByWeek: expect.any(Function),
      getEventDays: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useMonthFiles());
    const first = result.current;

    rerender();

    expect(result.current.clampDays).toBe(first.clampDays);
    expect(result.current.fileByWeek).toBe(first.fileByWeek);
    expect(result.current.getEventDays).toBe(first.getEventDays);
  });

  it("runs an open event to the ends of the data", () => {
    const { getEventDays } = renderHook(() => useMonthFiles()).result.current;
    const event = createRecord("neptune", "2026-03-04T10:00:00Z");

    expect(
      getEventDays({ ...event, end: null, start: null }, "UTC"),
    ).toStrictEqual({
      from: "1900-01-01",
      through: "2100-12-31",
    });
  });
});
