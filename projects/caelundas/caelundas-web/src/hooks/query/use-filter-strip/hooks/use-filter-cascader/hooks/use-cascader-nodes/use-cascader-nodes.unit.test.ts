import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterFields } from "../../../use-filter-fields/use-filter-fields";
import { usePickValues } from "../use-pick-values/use-pick-values";

import { useCascaderNodes } from "./use-cascader-nodes";

describe(useCascaderNodes, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useFilterFields());
    const { result: dependency1 } = renderHook(() => usePickValues());
    const { result } = renderHook(() =>
      useCascaderNodes({
        describeTagOption: dependency0.current.describeTagOption,
        toRowValue: dependency1.current.toRowValue,
      }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "nestOptions",
    ]);
  });
});
