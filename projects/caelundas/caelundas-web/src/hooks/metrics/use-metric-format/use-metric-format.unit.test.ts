import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG, getMetric } from "../../../../testing/metrics/metric-catalog";

import { useMetricFormat } from "./use-metric-format";

const { findMetricValue, formatMetricValue } = renderHook(() =>
  useMetricFormat(),
).result.current;

const MINUTE = 1;

const HOUR = 60 * MINUTE;

const DAY = 24 * HOUR;

describe(useMetricFormat, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricFormat());

    expect(result.current).toStrictEqual({
      findMetricValue: expect.any(Function) as unknown,
      formatMetricValue: expect.any(Function) as unknown,
    });
  });

  describe(formatMetricValue, () => {
    it("writes a count with a thousands separator", () => {
      expect(formatMetricValue(getMetric("events"), 12_345)).toBe("12,345");
    });

    it("writes a duration, in minutes, as hours and minutes", () => {
      expect(formatMetricValue(getMetric("duration"), 200 * MINUTE)).toBe(
        "3 h 20 min",
      );
    });

    it("writes a long duration as a span of years down to minutes", () => {
      expect(formatMetricValue(getMetric("duration"), 123.44 * HOUR)).toBe(
        "5 days, 3 hours, 26 minutes",
      );
    });

    it("writes every duration metric the same way, by its unit", () => {
      const durations = CATALOG.metrics.filter(
        (metric) => metric.unit === "DURATION",
      );

      expect(durations).toHaveLength(6);

      for (const metric of durations) {
        expect(formatMetricValue(metric, DAY + HOUR)).toBe("1 day, 1 hour");
      }
    });

    it("writes a share of time as a percent with one decimal", () => {
      expect(formatMetricValue(getMetric("covered-percent"), 12.34)).toBe(
        "12.3%",
      );
      expect(formatMetricValue(getMetric("total-time-percent"), 150)).toBe(
        "150.0%",
      );
      expect(
        formatMetricValue(getMetric("progressive-covered-percent"), 0),
      ).toBe("0.0%");
      expect(
        formatMetricValue(getMetric("progressive-total-percent"), null),
      ).toBe("–");
    });

    it("writes a start in the zone, as a date and a time", () => {
      const start = Date.UTC(2026, 2, 5, 15, 40);
      // Newer ICU data puts a narrow no-break space before the meridiem.
      const read = (slug: "first-start" | "last-start", zone: string): string =>
        formatMetricValue(getMetric(slug), start, zone).replaceAll(
          "\u202F",
          " ",
        );

      expect(read("first-start", "UTC")).toBe("Mar 5, 2026, 3:40 PM");
      expect(read("first-start", "America/New_York")).toBe(
        "Mar 5, 2026, 10:40 AM",
      );
      // The zone's format is kept for the next.
      expect(read("last-start", "America/New_York")).toBe(
        "Mar 5, 2026, 10:40 AM",
      );
    });

    it("writes UTC when no zone is given", () => {
      expect(
        formatMetricValue(
          getMetric("last-start"),
          Date.UTC(2026, 0, 1, 0, 5),
        ).replaceAll("\u202F", " "),
      ).toBe("Jan 1, 2026, 12:05 AM");
    });

    it("writes a dash for a value it does not have", () => {
      expect(formatMetricValue(getMetric("median-duration"), null)).toBe("–");
    });
  });

  describe(findMetricValue, () => {
    it("finds the value of the metric, or nothing", () => {
      const values = [{ metric: "events", previous: null, value: 4 }] as const;

      expect(findMetricValue(values, "events")?.value).toBe(4);
      expect(findMetricValue(values, "progressive-events")).toBeUndefined();
    });
  });
});
