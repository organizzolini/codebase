import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTimelinePeriods } from "./use-timeline-periods";

import type {
  TimelinePeriod,
  UseTimelinePeriodsProperties,
} from "./use-timeline-periods.types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function read(
  scale: UseTimelinePeriodsProperties["scale"],
  start: string,
  end: string,
  timeZone = "UTC",
): TimelinePeriod[][] {
  const range = { end: new Date(end), start: new Date(start) };

  return renderHook(() => useTimelinePeriods({ range, scale, timeZone })).result
    .current.rows;
}

describe(useTimelinePeriods, () => {
  it("returns its result", () => {
    const range = {
      end: new Date("2027-01-01T00:00:00Z"),
      start: new Date("2026-01-01T00:00:00Z"),
    };
    const { result } = renderHook(() =>
      useTimelinePeriods({ range, scale: "year", timeZone: "UTC" }),
    );

    expect(result.current).toStrictEqual({
      rows: [
        [{ label: "2026", length: 365 * DAY }],
        [
          { label: "H1 2026", length: 181 * DAY },
          { label: "H2 2026", length: 184 * DAY },
        ],
      ],
    });
  });

  it("names a month's one month, in the timeline's zone", () => {
    expect(
      read(
        "month",
        "2026-12-01T05:00:00Z",
        "2027-01-01T05:00:00Z",
        "America/New_York",
      ),
    ).toStrictEqual([[{ label: "December 2026", length: 31 * DAY }]]);
  });

  it("splits a week where its month turns", () => {
    expect(
      read("week", "2026-12-27T00:00:00Z", "2027-01-03T00:00:00Z"),
    ).toStrictEqual([
      [
        { label: "December 2026", length: 5 * DAY },
        { label: "January 2027", length: 2 * DAY },
      ],
    ]);
  });

  it("splits a week at the real midnight when its clocks change", () => {
    // London's clocks go forward on Sunday the 29th, a day of 23 hours.
    expect(
      read(
        "week",
        "2026-03-29T00:00:00Z",
        "2026-04-04T23:00:00Z",
        "Europe/London",
      ),
    ).toStrictEqual([
      [
        { label: "March 2026", length: 71 * HOUR },
        { label: "April 2026", length: 96 * HOUR },
      ],
    ]);
  });

  it("has none over a day, already named above its hours", () => {
    expect(
      read("day", "2026-12-15T00:00:00Z", "2026-12-16T00:00:00Z"),
    ).toStrictEqual([]);
  });
});
