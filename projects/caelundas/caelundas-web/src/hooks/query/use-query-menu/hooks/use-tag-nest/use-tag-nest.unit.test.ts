import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagNest } from "./use-tag-nest";

describe(useTagNest, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagNest());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "nestZodiacDimensions",
    ]);
  });
});
