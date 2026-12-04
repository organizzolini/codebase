import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupRows } from "../../../use-group-rows/use-group-rows";
import { useSortIcon } from "../use-sort-icon/use-sort-icon";
import { useSortItems } from "../use-sort-items/use-sort-items";
import { useSortMetric } from "../use-sort-metric/use-sort-metric";
import { useSorts } from "../use-sorts/use-sorts";

import { useSortChipActions } from "./use-sort-chip-actions";

import type { UseSortChipActionsResult } from "./use-sort-chip-actions.types";

function useSortChipActionsWithDependencies(): UseSortChipActionsResult {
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
  const { flipSortAt } = useSortItems({ findSortMetric, getSortIcon });

  return useSortChipActions({ flipSortAt });
}

describe(useSortChipActions, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortChipActionsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createSortChipActions",
    ]);
  });
});
