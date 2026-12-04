import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupRows } from "../../../use-group-rows/use-group-rows";
import { useSortMetric } from "../use-sort-metric/use-sort-metric";
import { useSorts } from "../use-sorts/use-sorts";

import { useSortIcon } from "./use-sort-icon";

import type { UseSortIconResult } from "./use-sort-icon.types";

function useSortIconWithDependencies(): UseSortIconResult {
  const { isOfferedRow } = useGroupRows();
  const { parseSortToken, toSortToken } = useSorts();
  const { findSortMetric, labelSort } = useSortMetric({
    parseSortToken,
    toSortToken,
  });

  return useSortIcon({ findSortMetric, isOfferedRow, labelSort });
}

describe(useSortIcon, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortIconWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "getSortIcon",
      "isSortChoice",
      "labelSortChip",
      "listSortNames",
    ]);
  });
});
