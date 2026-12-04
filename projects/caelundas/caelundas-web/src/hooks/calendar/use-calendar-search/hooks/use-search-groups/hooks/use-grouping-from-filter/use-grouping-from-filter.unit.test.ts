import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterScope } from "../../../../../../query/use-filter-picks/hooks/use-filter-scope/use-filter-scope";
import { useGroupRules } from "../use-group-rules/use-group-rules";
import { useOwnedValues } from "../use-owned-values/use-owned-values";

import { useGroupingFromFilter } from "./use-grouping-from-filter";

import type { UseGroupingFromFilterResult } from "./use-grouping-from-filter.types";

function useGroupingFromFilterWithDependencies(): UseGroupingFromFilterResult {
  const { scopeFilter } = useFilterScope();
  const { isSameValues, listGroupPicks, readOwnedField, readValues } =
    useOwnedValues();
  const { applyGroupRules } = useGroupRules({
    isSameValues,
    listGroupPicks,
    readOwnedField,
    readValues,
    scopeFilter,
  });

  return useGroupingFromFilter({
    applyGroupRules,
    isSameValues,
    readOwnedField,
    readValues,
    scopeFilter,
  });
}

describe(useGroupingFromFilter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupingFromFilterWithDependencies(),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "syncGroupingFromFilter",
      "toGroupSearch",
    ]);
  });
});
