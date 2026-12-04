import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSorts } from "../use-sorts/use-sorts";

import { useSortMetric } from "./use-sort-metric";

import type { UseSortMetricResult } from "./use-sort-metric.types";

function useSortMetricWithDependencies(): UseSortMetricResult {
  const { parseSortToken, toSortToken } = useSorts();

  return useSortMetric({ parseSortToken, toSortToken });
}

describe(useSortMetric, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortMetricWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "findSortMetric",
      "labelSort",
      "pathSort",
      "replaceSortAt",
    ]);
  });
});
