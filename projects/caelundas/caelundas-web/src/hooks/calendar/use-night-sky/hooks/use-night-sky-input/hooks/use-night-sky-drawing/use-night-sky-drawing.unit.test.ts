import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNightSkyDrawing } from "./use-night-sky-drawing";

describe(useNightSkyDrawing, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNightSkyDrawing());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "normalizeConstellationName",
      "readConstellationNames",
      "readNumber",
      "subscribeToReducedMotion",
      "toNightSkyDrawing",
      "toNightSkyInput",
    ]);
  });
});
