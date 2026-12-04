import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterScope } from "../../../../../../query/use-filter-picks/hooks/use-filter-scope/use-filter-scope";
import { useOwnedValues } from "../use-owned-values/use-owned-values";

import { useGroupRules } from "./use-group-rules";

import type { UseGroupRulesResult } from "./use-group-rules.types";

function useGroupRulesWithDependencies(): UseGroupRulesResult {
  const { scopeFilter } = useFilterScope();
  const { isSameValues, listGroupPicks, readOwnedField, readValues } =
    useOwnedValues();

  return useGroupRules({
    isSameValues,
    listGroupPicks,
    readOwnedField,
    readValues,
    scopeFilter,
  });
}

describe(useGroupRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupRulesWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "applyGroupRules",
    ]);
  });
});
