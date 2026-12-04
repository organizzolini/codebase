import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupRows } from "../../../use-group-rows/use-group-rows";
import { useSortIcon } from "../use-sort-icon/use-sort-icon";
import { useSortMetric } from "../use-sort-metric/use-sort-metric";
import { useSorts } from "../use-sorts/use-sorts";

import { useSortItems } from "./use-sort-items";

import type { UseSortItemsResult } from "./use-sort-items.types";

function useSortItemsWithDependencies(): UseSortItemsResult {
  const { isOfferedRow } = useGroupRows();
  const { parseSortToken, toSortToken } = useSorts();
  const { findSortMetric, labelSort } = useSortMetric({
    parseSortToken,
    toSortToken,
  });
  const { getSortIcon } = useSortIcon({
    findSortMetric,
    isOfferedRow,
    labelSort,
  });

  return useSortItems({ findSortMetric, getSortIcon });
}

describe(useSortItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortItemsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createKeyItems",
      "createMetricSortItems",
      "flipSortAt",
      "getSortChipIcon",
      "prefixTagItem",
    ]);
  });
});
