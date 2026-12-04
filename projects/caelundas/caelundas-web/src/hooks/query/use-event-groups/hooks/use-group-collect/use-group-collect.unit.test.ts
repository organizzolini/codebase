import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupCollect } from "./use-group-collect";

describe(useGroupCollect, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupCollect());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "collectGroups",
      "listLevelKeys",
      "promoteGroups",
    ]);
  });
});
