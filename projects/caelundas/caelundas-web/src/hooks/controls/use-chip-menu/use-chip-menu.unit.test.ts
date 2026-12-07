import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChipMenu } from "./use-chip-menu";

describe(useChipMenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChipMenu());

    expect(result.current).toStrictEqual({
      moveListItem: expect.anything(),
      toReverseItem: expect.any(Function),
    });
  });

  const { result } = renderHook(() => useChipMenu());
  const { moveListItem, toReverseItem } = result.current;

  it("moves an item one place left or right", () => {
    expect(moveListItem(["a", "b", "c"], 1, -1)).toStrictEqual(["b", "a", "c"]);
    expect(moveListItem(["a", "b", "c"], 1, 1)).toStrictEqual(["a", "c", "b"]);
  });

  it("leaves the list as it was when the move would leave it", () => {
    expect(moveListItem(["a", "b"], 0, -1)).toStrictEqual(["a", "b"]);
    expect(moveListItem(["a", "b"], 1, 1)).toStrictEqual(["a", "b"]);
    expect(moveListItem(["a"], 3, 1)).toStrictEqual(["a"]);
  });

  it("names the Reverse item for each direction", () => {
    expect(toReverseItem().label).toBe(toReverseItem("none").label);
    expect(toReverseItem("asc").label).not.toBe(toReverseItem("desc").label);
  });
});
