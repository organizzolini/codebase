import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useColorPalette } from "./use-color-palette";

describe(useColorPalette, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useColorPalette());

    expect(result.current).toStrictEqual({
      hashColor: expect.any(Function) as unknown,
      listValues: expect.any(Function) as unknown,
      pickColor: expect.any(Function) as unknown,
    });
  });
});
