import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOwnedValues } from "./use-owned-values";

describe(useOwnedValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOwnedValues());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "isSameValues",
      "listGroupPicks",
      "readOwnedField",
      "readValues",
    ]);
  });
});
