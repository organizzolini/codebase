import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventCompare } from "./use-event-compare";

describe(useEventCompare, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventCompare());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "compareEvents",
      "isEventSort",
      "measureGroup",
      "rankEvents",
    ]);
  });
});
