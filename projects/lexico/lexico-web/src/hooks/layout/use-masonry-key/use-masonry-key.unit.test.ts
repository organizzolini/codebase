import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { useMasonryKey } from "./use-masonry-key";

const { keyOf } = renderHook(() => useMasonryKey()).result.current;

describe(useMasonryKey, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMasonryKey());

    expect(result.current).toStrictEqual({
      keyOf: expect.any(Function) as unknown,
    });
  });

  it("reads the key of a card", () => {
    expect(keyOf(createElement("div", { key: "card-1" }))).toBe("card-1");
  });

  it("is empty for text", () => {
    expect(keyOf("text")).toBe("");
  });
});
