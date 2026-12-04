import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricSort } from "./use-metric-sort";

const { getSortMetric } = renderHook(() => useMetricSort()).result.current;

describe(useMetricSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricSort());

    expect(result.current).toStrictEqual({
      getSortMetric: expect.any(Function) as unknown,
    });
  });

  describe(getSortMetric, () => {
    it("names the metric a sort measures", () => {
      expect(getSortMetric({ direction: "asc", key: "count" })).toBe("events");
      expect(getSortMetric({ direction: "asc", key: "first" })).toBe(
        "first-start",
      );
      expect(getSortMetric({ direction: "asc", key: "duration" })).toBe(
        "duration",
      );
    });

    it("names none for a name or an order", () => {
      expect(getSortMetric({ direction: "asc", key: "name" })).toBeUndefined();
    });

    it("takes a metric sort's slug when it is one", () => {
      expect(
        getSortMetric({ direction: "desc", key: "metric", metric: "events" }),
      ).toBe("events");
      expect(
        getSortMetric({ direction: "desc", key: "metric", metric: "no way" }),
      ).toBeUndefined();
    });
  });
});
