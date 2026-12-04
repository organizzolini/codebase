import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMoveItem } from "./use-move-item";

const { moveListItem } = renderHook(() => useMoveItem()).result.current;

describe(useMoveItem, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMoveItem());

    expect(result.current).toStrictEqual({
      moveListItem: expect.any(Function) as unknown,
    });
  });

  it("moves an item one place left or right", () => {
    expect(moveListItem(["a", "b", "c"], 1, -1)).toStrictEqual(["b", "a", "c"]);
    expect(moveListItem(["a", "b", "c"], 1, 1)).toStrictEqual(["a", "c", "b"]);
  });

  it("leaves the list as it was when the move would leave it", () => {
    expect(moveListItem(["a", "b"], 0, -1)).toStrictEqual(["a", "b"]);
    expect(moveListItem(["a", "b"], 1, 1)).toStrictEqual(["a", "b"]);
    expect(moveListItem(["a"], 3, 1)).toStrictEqual(["a"]);
  });
});
