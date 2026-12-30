import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DEFAULT_ANCHOR } from "../../../../layouts-skeleton.constants";

import { useTimelineAxis } from "./use-timeline-axis";

import type { TimelineScale } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

function readAxis(
  scale: TimelineScale,
  day = "2026-12-30",
): ReturnType<typeof useTimelineAxis> {
  const anchor = new Date(`${day}T12:00:00.000Z`);

  return renderHook(() => useTimelineAxis({ anchor, scale, today: day })).result
    .current;
}

function readLabels(
  parts: readonly { label: string | undefined }[],
): (string | undefined)[] {
  return parts.map(({ label }) => label);
}

describe(useTimelineAxis, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useTimelineAxis({
        anchor: DEFAULT_ANCHOR,
        scale: "week",
        today: undefined,
      }),
    );

    expect(result.current).toStrictEqual({
      center: expect.any(Number),
      headings: [
        [
          { key: "2001-02", label: undefined, span: 4 },
          { key: "2001-03", label: undefined, span: 3 },
        ],
        [{ key: "2001-02-25", label: undefined, span: 7 }],
      ],
      units: Array.from({ length: 7 }, () => ({
        isToday: false,
        key: expect.any(String),
        label: undefined,
        span: 1,
      })),
      width: "70rem",
    });
  });

  it("names a month's days under its weeks, and those under the month", () => {
    const { headings, units, width } = readAxis("month");
    const [months = [], weeks = []] = headings;

    expect(months).toMatchObject([{ label: "December 2026", span: 31 }]);
    expect(readLabels(weeks)).toStrictEqual([
      "W49 Nov 29 - 5",
      "W50 Dec 6 - 12",
      "W51 Dec 13 - 19",
      "W52 Dec 20 - 26",
      "W1 Dec 27 - 2",
    ]);
    expect(weeks.map(({ span }) => span)).toStrictEqual([5, 7, 7, 7, 5]);
    expect(units).toHaveLength(31);
    expect(units[0]?.label).toBe("Tue 1");
    expect(units.filter(({ isToday }) => isToday)).toMatchObject([
      { label: "Wed 30" },
    ]);
    expect(width).toBe("124rem");
  });

  it("names a week's days under the week, and that under its months", () => {
    const { headings, units } = readAxis("week", "2026-03-10");

    expect(headings.map((heading) => readLabels(heading))).toStrictEqual([
      ["March 2026"],
      ["W11 Mar 8 - 14"],
    ]);
    expect(units[0]?.label).toBe("Sun 8");
    expect(units.at(-1)?.label).toBe("Sat 14");
  });

  it("names a year's months under its quarters and halves, each as long as its days", () => {
    const { headings, units } = readAxis("year");

    expect(headings.map((heading) => readLabels(heading))).toStrictEqual([
      ["2026"],
      ["H1 2026", "H2 2026"],
      ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"],
    ]);
    expect(headings[2]?.[0]?.span).toBe(90);
    expect(units).toHaveLength(12);
    expect(units[1]).toMatchObject({ label: "Feb", span: 28 });
    expect(units.at(-1)).toMatchObject({ isToday: true, label: "Dec" });
  });

  it("names a day's quarter hours under the day", () => {
    const { headings, units } = readAxis("day");

    expect(headings.map((heading) => readLabels(heading))).toStrictEqual([
      ["Wednesday, December 30, 2026"],
    ]);
    expect(units).toHaveLength(96);
    expect(readLabels(units.slice(0, 2))).toStrictEqual(["12:00", "12:15"]);
    expect(units[53]?.label).toBe("1:15");
    expect(units.some(({ isToday }) => isToday)).toBe(false);
  });

  it("centers on the day it opens on", () => {
    expect(readAxis("month").center).toBeGreaterThan(29 / 31);
    expect(readAxis("month", "2026-12-01").center).toBeLessThan(1 / 31);
  });
});
