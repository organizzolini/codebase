import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventCompare } from "../use-event-compare/use-event-compare";

import { useEventSort } from "./use-event-sort";

describe(useEventSort, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useEventCompare());
    const { result: dependency1 } = renderHook(() => useEventCompare());
    const { result: dependency2 } = renderHook(() => useEventCompare());
    const { result } = renderHook(() =>
      useEventSort({
        compareEvents: dependency2.current.compareEvents,
        isEventSort: dependency0.current.isEventSort,
        rankEvents: dependency1.current.rankEvents,
      }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createTagRanks",
      "sortGroupEvents",
      "sortListedEvents",
    ]);
  });
});
