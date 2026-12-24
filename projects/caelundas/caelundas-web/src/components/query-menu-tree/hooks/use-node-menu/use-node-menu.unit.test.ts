import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNodeMenu } from "./use-node-menu";

import type { MouseEvent, SyntheticEvent } from "react";

describe(useNodeMenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNodeMenu());

    expect(result.current).toStrictEqual({
      countPicked: expect.any(Function),
      keepPress: expect.any(Function),
      swallowPress: expect.any(Function),
      toCountText: expect.any(Function),
    });
  });

  const { countPicked, keepPress, swallowPress, toCountText } = renderHook(() =>
    useNodeMenu(),
  ).result.current;

  describe(keepPress, () => {
    it("stops a press from reaching the row beneath", () => {
      const stopPropagation = vi.fn<() => void>();

      keepPress({ stopPropagation } as unknown as SyntheticEvent);

      expect(stopPropagation).toHaveBeenCalledTimes(1);
    });
  });

  describe(swallowPress, () => {
    it("keeps a press to the button, and the focus where it was", () => {
      const stopPropagation = vi.fn<() => void>();
      const preventDefault = vi.fn<() => void>();

      swallowPress({
        preventDefault,
        stopPropagation,
      } as unknown as MouseEvent);

      expect(stopPropagation).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalledTimes(1);
    });
  });

  describe(countPicked, () => {
    it("counts the tags in the picks", () => {
      expect(countPicked(["a", "b", "c"], ["b", "c", "z"])).toBe(2);
    });
  });

  describe(toCountText, () => {
    it("reads picked over total, and nothing for none", () => {
      expect(toCountText(3, 12)).toBe("3/12");
      expect(toCountText(0, 12)).toBeUndefined();
    });
  });
});
