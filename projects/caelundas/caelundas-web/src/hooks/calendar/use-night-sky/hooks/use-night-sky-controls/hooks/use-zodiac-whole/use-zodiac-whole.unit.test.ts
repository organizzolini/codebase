import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNightSkyInput } from "../../../use-night-sky-input/use-night-sky-input";

import { useZodiacWhole } from "./use-zodiac-whole";

describe(useZodiacWhole, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useZodiacWhole(useNightSkyInput()));

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "isZodiacWhole",
      "listShownFigures",
      "toResetChange",
      "toSkyParameterChange",
      "toVisibilityChange",
    ]);
  });
});
