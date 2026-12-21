import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMoveItem } from "./use-move-item";

const { moveItem } = renderHook(() => useMoveItem()).result.current;

describe(useMoveItem, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMoveItem());

    expect(result.current).toStrictEqual({
      moveItem: expect.any(Function) as unknown,
    });
  });

  it("moves an item one step toward the start", () => {
    expect(moveItem(["a", "b", "c"], 1, -1)).toStrictEqual(["b", "a", "c"]);
  });

  it("moves an item one step toward the end", () => {
    expect(moveItem(["a", "b", "c"], 1, 1)).toStrictEqual(["a", "c", "b"]);
  });

  it("leaves the list as it is at either end", () => {
    expect(moveItem(["a", "b"], 0, -1)).toStrictEqual(["a", "b"]);
    expect(moveItem(["a", "b"], 1, 1)).toStrictEqual(["a", "b"]);
  });
});
