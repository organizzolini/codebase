import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG, getMetric } from "../../../../testing/metrics/metric-catalog";

import { useMetricChange } from "./use-metric-change";

const { formatMetricChange } = renderHook(() => useMetricChange()).result
  .current;

const MINUTE = 1;

const HOUR = 60 * MINUTE;

const DAY = 24 * HOUR;

describe(useMetricChange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricChange());

    expect(result.current).toStrictEqual({
      formatMetricChange: expect.any(Function) as unknown,
    });
  });

  describe(formatMetricChange, () => {
    it("says nothing without a previous value", () => {
      expect(formatMetricChange(getMetric("events"), 5, null)).toStrictEqual({
        direction: "flat",
        percent: null,
        percentText: "",
        text: "",
      });
    });

    it("writes a rise of a count in its noun, with its percent", () => {
      expect(formatMetricChange(getMetric("events"), 112, 100)).toStrictEqual({
        direction: "up",
        percent: 12,
        percentText: "+12%",
        text: "+12 events",
      });
    });

    it("writes a fall to one, in the singular", () => {
      expect(
        formatMetricChange(getMetric("unique-names"), 9, 10),
      ).toStrictEqual({
        direction: "down",
        percent: -10,
        percentText: "-10%",
        text: "-1 unique name",
      });
    });

    it("names a count by the metric's name, singular for one, word by word", () => {
      expect(formatMetricChange(getMetric("days-with-events"), 4, 3).text).toBe(
        "+1 day with event",
      );
      expect(formatMetricChange(getMetric("unique-tags"), 7, 5).text).toBe(
        "+2 unique tags",
      );
    });

    it("rounds a percent to one decimal", () => {
      expect(
        formatMetricChange(getMetric("events"), 1031, 1000).percentText,
      ).toBe("+3.1%");
    });

    it("reads a missing value as none", () => {
      expect(formatMetricChange(getMetric("events"), null, 4)).toStrictEqual({
        direction: "down",
        percent: -100,
        percentText: "-100%",
        text: "-4 events",
      });
    });

    it("has no percent from a previous value of none", () => {
      expect(
        formatMetricChange(getMetric("days-with-events"), 3, 0),
      ).toStrictEqual({
        direction: "up",
        percent: null,
        percentText: "",
        text: "+3 days with events",
      });
    });

    it("writes a change of duration in hours and minutes", () => {
      expect(
        formatMetricChange(getMetric("duration"), 500 * MINUTE, 300 * MINUTE)
          .text,
      ).toBe("+3 h 20 min");
    });

    it("writes a long change compactly, with its sign", () => {
      expect(
        formatMetricChange(getMetric("duration"), 100_000 * MINUTE, 0).text,
      ).toBe("+2 mo 1 w 2 d");
      expect(
        formatMetricChange(getMetric("duration"), 0, 78_512.4 * HOUR).text,
      ).toBe("-8 y 11 mo 3 w");
    });

    it("writes a change of a share in points", () => {
      expect(
        formatMetricChange(getMetric("covered-percent"), 12.5, 10).text,
      ).toBe("+2.5 pts");
    });

    it("keeps every share of time out of the additive metrics", () => {
      expect(
        CATALOG.metrics
          .filter((metric) => metric.unit === "NONE")
          .map((metric) => metric.additive),
      ).toStrictEqual([false, false, false, false]);
    });

    it("writes a change of a start, in milliseconds, as the time it moved", () => {
      expect(
        formatMetricChange(
          getMetric("first-start"),
          2 * DAY * 60_000,
          DAY * 60_000,
        ).text,
      ).toBe("+1 d");
    });

    it("calls a number that did not move flat", () => {
      expect(formatMetricChange(getMetric("events"), 7, 7)).toStrictEqual({
        direction: "flat",
        percent: 0,
        percentText: "0%",
        text: "No change",
      });
    });

    it("calls none against none flat with no percent", () => {
      expect(formatMetricChange(getMetric("events"), 0, 0)).toStrictEqual({
        direction: "flat",
        percent: null,
        percentText: "",
        text: "No change",
      });
    });

    it("leaves out a percent that rounds to none", () => {
      expect(
        formatMetricChange(getMetric("events"), 100_001, 100_000).percentText,
      ).toBe("");
    });
  });
});
