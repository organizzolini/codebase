import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useExpandDepth } from "./use-expand-depth";

const { expandDepth } = renderHook(() => useExpandDepth()).result.current;

describe(useExpandDepth, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useExpandDepth());

    expect(result.current).toStrictEqual({
      expandDepth: expect.any(Function),
    });
  });

  describe("expandDepth", () => {
    it("counts the levels beneath the parent, and one more", () => {
      expect(expandDepth(3, "")).toBe(4);
      expect(expandDepth(3, "/0:a")).toBe(3);
      expect(expandDepth(3, "/0:a/1:x")).toBe(2);
      expect(expandDepth(3, "/0:a/1:x/2:y")).toBe(1);
    });
  });
});
