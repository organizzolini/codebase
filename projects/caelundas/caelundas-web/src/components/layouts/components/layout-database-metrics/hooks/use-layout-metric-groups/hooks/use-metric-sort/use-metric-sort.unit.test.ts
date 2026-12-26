import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useMetricSort } from "./use-metric-sort";

const { toMetricSort } = renderHook(() => useMetricSort()).result.current;

describe(useMetricSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricSort());

    expect(result.current).toStrictEqual({
      toMetricSort: expect.any(Function),
    });
  });

  describe("toMetricSort", () => {
    it("keeps the leading metric sorts, the API's order holding from the first other", () => {
      const metric = { field: "events", order: "DESCENDING" } as const;

      expect(
        toMetricSort(CATALOG, [
          metric,
          { field: "name", order: "ASCENDING" },
          metric,
        ]),
      ).toStrictEqual([metric]);
      expect(
        toMetricSort(CATALOG, [{ field: "name", order: "ASCENDING" }, metric]),
      ).toStrictEqual([]);
    });

    it("takes a hyphenated attribute for no metric", () => {
      expect(
        toMetricSort(CATALOG, [{ field: "event-subtype", order: "ASCENDING" }]),
      ).toStrictEqual([]);
    });

    it("keeps none for no sort", () => {
      expect(toMetricSort(CATALOG, undefined)).toStrictEqual([]);
    });
  });
});
