import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePressHandlers } from "./use-press-handlers";

describe(usePressHandlers, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePressHandlers());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createPressHandlers",
      "keepParentPicks",
    ]);
  });
});
