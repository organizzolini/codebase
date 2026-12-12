import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintTags } from "./use-paint-tags";

describe(usePaintTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintTags());

    expect(result.current).toStrictEqual({
      paintTags: expect.any(Function),
    });
  });
});
