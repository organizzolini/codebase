import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNightSkyColors } from "../../../use-night-sky-colors/use-night-sky-colors";
import { useNightSkyDrawing } from "../use-night-sky-drawing/use-night-sky-drawing";
import { useStrokes } from "../use-strokes/use-strokes";

import { useNightSkyOverrides } from "./use-night-sky-overrides";

import type { UseReducedMotionResult } from "./use-night-sky-overrides.types";

function useNightSkyOverridesWithDependencies(): UseReducedMotionResult {
  const { normalizeHexadecimalColor } = useNightSkyColors();
  const { readConstellationNames, readNumber } = useNightSkyDrawing();
  const { clampNumber, readStrokes } = useStrokes({
    normalizeHexadecimalColor,
  });

  return useNightSkyOverrides({
    clampNumber,
    normalizeHexadecimalColor,
    readConstellationNames,
    readNumber,
    readStrokes,
  });
}

describe(useNightSkyOverrides, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNightSkyOverridesWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "isReducedMotion",
      "omitOldSkyKeys",
      "readNightSkyOverrides",
    ]);
  });
});
