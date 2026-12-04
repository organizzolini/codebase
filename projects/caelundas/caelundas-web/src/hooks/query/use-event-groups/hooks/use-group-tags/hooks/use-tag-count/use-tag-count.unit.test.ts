import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagCount } from "./use-tag-count";

describe(useTagCount, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagCount());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "countTags",
      "listChildTags",
      "listLeafIds",
      "pluralize",
    ]);
  });
});
