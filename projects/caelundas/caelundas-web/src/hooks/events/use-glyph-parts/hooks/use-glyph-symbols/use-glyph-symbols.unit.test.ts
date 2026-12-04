import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGlyphSymbols } from "./use-glyph-symbols";

describe(useGlyphSymbols, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGlyphSymbols());

    expect(result.current).toStrictEqual({
      readNamedIcon: expect.any(Function) as unknown,
      readSymbol: expect.any(Function) as unknown,
      toCharacters: expect.any(Function) as unknown,
    });
  });
});
