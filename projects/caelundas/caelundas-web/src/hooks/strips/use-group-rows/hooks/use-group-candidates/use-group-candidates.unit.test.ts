import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupCandidates } from "./use-group-candidates";

describe(useGroupCandidates, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupCandidates());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "pickCandidates",
      "toFieldItem",
      "toTagItemRows",
    ]);
  });
});
