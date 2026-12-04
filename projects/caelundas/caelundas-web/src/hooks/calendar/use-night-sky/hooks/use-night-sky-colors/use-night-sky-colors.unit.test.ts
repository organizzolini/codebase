import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNightSkyColors } from "./use-night-sky-colors";

describe(useNightSkyColors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNightSkyColors());

    expect(result.current).toStrictEqual({
      normalizeHexadecimalColor: expect.any(Function) as unknown,
    });
  });
});
