import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTree } from "../../../../../../tags/use-tag-tree/use-tag-tree";

import { useTagRender } from "./use-tag-render";

describe(useTagRender, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagRender(useTagTree()));

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "describeTagOption",
      "isNumericFacet",
      "renderTagValue",
    ]);
  });
});
