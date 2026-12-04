import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSortTotals } from "./use-sort-totals";

import type { EventMetricsData } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

const { addSortMetrics, keepShownTotals } = renderHook(() => useSortTotals())
  .result.current;

describe(useSortTotals, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortTotals());

    expect(result.current).toStrictEqual({
      addSortMetrics: expect.any(Function) as unknown,
      keepShownTotals: expect.any(Function) as unknown,
    });
  });

  describe(addSortMetrics, () => {
    it("reads the metrics a sort orders by that are not shown", () => {
      expect(
        addSortMetrics(
          ["unique-names"],
          [
            { direction: "desc", key: "count" },
            { direction: "asc", key: "first" },
            { direction: "asc", key: "metric", metric: "duration" },
            { direction: "asc", key: "name" },
          ],
        ),
      ).toStrictEqual(["unique-names", "events", "first-start", "duration"]);
    });

    it("keeps the same list when every sort metric is shown or there are none", () => {
      const metrics = ["events"];

      expect(addSortMetrics(metrics, undefined)).toBe(metrics);
      expect(
        addSortMetrics(metrics, [{ direction: "asc", key: "count" }]),
      ).toBe(metrics);
    });
  });

  describe(keepShownTotals, () => {
    const data: EventMetricsData = {
      groups: [],
      timezone: "UTC",
      total: [
        { metric: "events", previous: null, value: 1 },
        { metric: "progressive-events", previous: null, value: 2 },
      ],
    };

    it("drops the totals of metrics read only to sort by", () => {
      expect(keepShownTotals(data, ["progressive-events"]).total).toStrictEqual(
        [{ metric: "progressive-events", previous: null, value: 2 }],
      );
    });

    it("returns the answer itself when every total is shown", () => {
      expect(keepShownTotals(data, ["events", "progressive-events"])).toBe(
        data,
      );
    });
  });
});
