import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRunDay } from "./use-run-day";

describe(useRunDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRunDay());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "getRunDay",
      "placeEvent",
    ]);
  });
});
