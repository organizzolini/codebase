import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useExpansionWatch } from "./use-expansion-watch";

describe(useExpansionWatch, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useExpansionWatch());

    expect(result.current).toStrictEqual({
      scrollRowToTop: expect.any(Function) as unknown,
      watchExpansion: expect.any(Function) as unknown,
    });
  });
});
