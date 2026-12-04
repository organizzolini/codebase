import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStandIn } from "./use-stand-in";

describe(useStandIn, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStandIn());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createStandIn",
      "splitRuns",
    ]);
  });
});
