import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSelectRestrict } from "./use-select-restrict";

describe(useSelectRestrict, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSelectRestrict());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "isDerivedFieldSelected",
      "isTagSelected",
      "restrictGroupFields",
      "restrictSortKeys",
    ]);
  });
});
