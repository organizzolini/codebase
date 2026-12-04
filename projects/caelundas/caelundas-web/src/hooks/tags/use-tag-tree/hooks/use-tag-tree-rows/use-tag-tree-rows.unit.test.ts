import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTreeNames } from "../use-tag-tree-names/use-tag-tree-names";

import { useTagTreeRows } from "./use-tag-tree-rows";

import type { UseTagTreeRowsResult } from "./use-tag-tree-rows.types";

function useTagTreeRowsWithDependencies(): UseTagTreeRowsResult {
  const { countSelectedBelow, readFolder, readName } = useTagTreeNames();

  return useTagTreeRows({ countSelectedBelow, readFolder, readName });
}

describe(useTagTreeRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTreeRowsWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "numberAt",
      "toTagTreeRows",
    ]);
  });
});
