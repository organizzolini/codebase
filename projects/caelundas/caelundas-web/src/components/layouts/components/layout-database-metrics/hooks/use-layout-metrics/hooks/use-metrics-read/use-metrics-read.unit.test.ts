import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRangeDates } from "../../../../../../hooks/use-range-dates/use-range-dates";
import { useMetricTree } from "../../../use-metric-tree/use-metric-tree";

import { useMetricsRead } from "./use-metrics-read";

import type { UseMetricsReadOptions } from "./use-metrics-read.types";

const OPTIONS: UseMetricsReadOptions = {
  anchor: new Date("2026-03-01T12:00:00.000Z"),
  metrics: ["unique-names"],
  sort: undefined,
};

describe(useMetricsRead, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useMetricsRead(OPTIONS, { ...useMetricTree(), ...useRangeDates() }),
    );

    expect(result.current).toStrictEqual({
      days: ["2026-03-01", "2026-03-31"],
      metrics: ["unique-names"],
    });
  });

  it("covers the days through the last", () => {
    const { result } = renderHook(() =>
      useMetricsRead(
        { ...OPTIONS, lastDay: "2026-03-07" },
        { ...useMetricTree(), ...useRangeDates() },
      ),
    );

    expect(result.current.days).toStrictEqual(["2026-03-01", "2026-03-07"]);
  });

  it("reads a metric the sort orders by", () => {
    const { result } = renderHook(() =>
      useMetricsRead(
        {
          ...OPTIONS,
          sort: [{ sortDirection: "ASC", sortKey: "COUNT" }],
        },
        { ...useMetricTree(), ...useRangeDates() },
      ),
    );

    expect(result.current.metrics).toStrictEqual(["unique-names", "events"]);
  });
});
