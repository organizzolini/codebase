import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupItems } from "../../../use-group-items/use-group-items";
import { useGroupRows } from "../../../use-group-rows/use-group-rows";
import { useSortIcon } from "../use-sort-icon/use-sort-icon";
import { useSortItems } from "../use-sort-items/use-sort-items";
import { useSortMetric } from "../use-sort-metric/use-sort-metric";
import { useSorts } from "../use-sorts/use-sorts";

import { useViewSortItems } from "./use-view-sort-items";

import type { UseViewSortItemsResult } from "./use-view-sort-items.types";

function useViewSortItemsWithDependencies(): UseViewSortItemsResult {
  const {
    describeTagItems,
    dropListedRows,
    isOfferedRow,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  } = useGroupRows();
  const { createGroupItems } = useGroupItems({
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  });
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
  const { createKeyItems, createMetricSortItems, prefixTagItem } = useSortItems(
    { findSortMetric, getSortIcon },
  );

  return useViewSortItems({
    createGroupItems,
    createKeyItems,
    createMetricSortItems,
    prefixTagItem,
  });
}

describe(useViewSortItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViewSortItemsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createSortItems",
      "createViewSortItems",
    ]);
  });
});
