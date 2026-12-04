import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagCollect } from "./use-tag-collect";

describe(useTagCollect, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagCollect());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "collectFieldTagIds",
      "toQueryTag",
    ]);
  });
});
