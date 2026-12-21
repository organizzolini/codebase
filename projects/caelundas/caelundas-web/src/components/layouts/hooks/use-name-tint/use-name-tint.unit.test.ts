import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNameTint } from "./use-name-tint";

const { getNameTint } = renderHook(() => useNameTint()).result.current;

describe(useNameTint, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNameTint());

    expect(result.current).toStrictEqual({
      getNameTint: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useNameTint());
    const first = result.current;

    rerender();

    expect(result.current.getNameTint).toBe(first.getNameTint);
  });

  describe(getNameTint, () => {
    it("mixes the color into the background", () => {
      expect(getNameTint("#b91c1c")).toStrictEqual({
        background: "color-mix(in oklab, #b91c1c 20%, hsl(var(--background)))",
      });
    });

    it("gives no tint to an event with no color", () => {
      expect(getNameTint(null)).toBeUndefined();
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useNameTint());

      expect(result.current).toStrictEqual({
        getNameTint: expect.any(Function),
      });
    });
  });
});
