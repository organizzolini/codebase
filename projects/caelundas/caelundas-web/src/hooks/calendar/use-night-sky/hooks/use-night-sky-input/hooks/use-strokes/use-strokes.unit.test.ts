import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNightSkyColors } from "../../../use-night-sky-colors/use-night-sky-colors";

import { useStrokes } from "./use-strokes";

import type { UseStrokesResult } from "./use-strokes.types";

function useStrokesWithDependencies(): UseStrokesResult {
  const { normalizeHexadecimalColor } = useNightSkyColors();

  return useStrokes({ normalizeHexadecimalColor });
}

describe(useStrokes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStrokesWithDependencies());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "clampNumber",
      "readStrokes",
    ]);
  });
});
