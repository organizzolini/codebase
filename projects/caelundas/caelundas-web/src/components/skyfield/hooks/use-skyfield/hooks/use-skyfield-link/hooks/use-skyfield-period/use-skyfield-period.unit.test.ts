import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useSkyfieldPeriod } from "./use-skyfield-period";

describe(useSkyfieldPeriod, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 16, 12) });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPeriod());

    expect(result.current).toStrictEqual({
      readSkyfieldPeriod: expect.any(Function) as unknown,
    });
  });

  it.each([
    [
      "calendar-month",
      ["2026-11-29", "2027-01-02"],
      ["2026-11-24", "2027-01-14"],
      "2026-12-01",
    ],
    [
      "calendar-week",
      ["2026-12-13", "2026-12-19"],
      ["2026-12-13", "2026-12-19"],
      "2026-12-13",
    ],
    [
      "calendar-day",
      ["2026-12-01", "2026-12-31"],
      ["2026-12-01", "2026-12-01"],
      "2026-12-01",
    ],
    [
      "table",
      ["2026-12-10", "2026-12-20"],
      ["2026-12-10", "2026-12-20"],
      "2026-12-10",
    ],
    [
      "timeline",
      ["2026-12-10", "2026-12-20"],
      ["2026-12-01", "2026-12-31"],
      "2026-12-10",
    ],
  ] as const)(
    "starts the %s's sky on the first filtered day",
    (layout, dates, days, skyDate) => {
      const { result } = renderHook(() => useSkyfieldPeriod());

      expect(result.current.readSkyfieldPeriod(dates, layout)).toStrictEqual({
        days,
        skyDate,
      });
    },
  );

  it.each([
    [undefined, ["2026-11-24", "2027-01-14"], "2026-12-01"],
    ["calendar-day", ["2026-12-16", "2026-12-16"], "2026-12-16"],
    ["calendar-month", ["2026-11-24", "2027-01-14"], "2026-12-01"],
    ["calendar-week", ["2026-12-13", "2026-12-19"], "2026-12-13"],
    ["calendar-year", ["2026-01-01", "2026-12-31"], "2026-01-01"],
    ["table", ["2026-12-01", "2026-12-31"], "2026-12-01"],
    ["timeline", ["2026-12-01", "2026-12-31"], "2026-12-01"],
  ] as const)(
    "starts the %s's sky on the first day it shows with no days filtered",
    (layout, days, skyDate) => {
      const { result } = renderHook(() => useSkyfieldPeriod());

      expect(
        result.current.readSkyfieldPeriod(undefined, layout),
      ).toStrictEqual({ days, skyDate });
    },
  );
});
