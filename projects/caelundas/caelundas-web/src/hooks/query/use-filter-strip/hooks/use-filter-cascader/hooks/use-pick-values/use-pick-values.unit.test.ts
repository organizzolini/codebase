import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickValues } from "./use-pick-values";

describe(usePickValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickValues());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "isValue",
      "listPickFields",
      "toFilterValue",
      "toRowValue",
    ]);
  });
});
