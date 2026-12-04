import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupNames } from "../use-group-names/use-group-names";
import { useGroupSorting } from "../use-group-sorting/use-group-sorting";

import { useGroupRanking } from "./use-group-ranking";

describe(useGroupRanking, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useGroupNames());
    const { result: dependency1 } = renderHook(() => useGroupSorting());
    const { result: dependency2 } = renderHook(() => useGroupSorting());
    const { result } = renderHook(() =>
      useGroupRanking({
        compareNatural: dependency0.current.compareNatural,
        measureGroup: dependency1.current.measureGroup,
        sortGroupEvents: dependency2.current.sortGroupEvents,
      }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "sortEventGroups",
    ]);
  });
});
