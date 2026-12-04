import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickValues } from "../use-pick-values/use-pick-values";

import { useFilterBuild } from "./use-filter-build";

describe(useFilterBuild, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => usePickValues());
    const { result } = renderHook(() =>
      useFilterBuild({ listPickFields: dependency0.current.listPickFields }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toFilterQuery",
    ]);
  });
});
