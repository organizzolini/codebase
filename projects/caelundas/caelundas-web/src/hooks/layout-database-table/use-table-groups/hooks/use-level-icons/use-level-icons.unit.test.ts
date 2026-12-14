import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelIcons } from "./use-level-icons";

describe(useLevelIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelIcons());

    expect(result.current).toStrictEqual({
      getLevelIcons: expect.any(Function),
    });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useLevelIcons());
    const first = result.current.getLevelIcons;

    rerender();

    expect(result.current.getLevelIcons).toBe(first);
  });

  it("names no icon for a field that is not derived", () => {
    const { result } = renderHook(() => useLevelIcons());

    expect(result.current.getLevelIcons("")).toStrictEqual([]);
    expect(result.current.getLevelIcons("nowhere")).toStrictEqual([undefined]);
  });
});
