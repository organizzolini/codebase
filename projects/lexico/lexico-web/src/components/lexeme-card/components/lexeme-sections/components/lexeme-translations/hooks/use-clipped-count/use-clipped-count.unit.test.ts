import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useClippedCount } from "./use-clipped-count";

const { countClipped } = renderHook(() => useClippedCount()).result.current;

/** A list whose items end at the given offsets below its top. */
function listWith(bottoms: number[]): HTMLElement {
  const list = document.createElement("ul");

  vi.spyOn(list, "getBoundingClientRect").mockReturnValue({
    top: 0,
  } as DOMRect);
  for (const bottom of bottoms) {
    const item = document.createElement("li");

    vi.spyOn(item, "getBoundingClientRect").mockReturnValue({
      bottom,
    } as DOMRect);
    list.append(item);
  }

  return list;
}

describe(useClippedCount, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClippedCount());

    expect(result.current).toStrictEqual({
      countClipped: expect.any(Function) as unknown,
    });
  });

  it("counts the items that end below the first two lines", () => {
    expect(countClipped(listWith([10, 30, 50, 70]))).toBe(2);
  });

  it("counts none when every item fits in two lines", () => {
    expect(countClipped(listWith([10, 30]))).toBe(0);
  });
});
