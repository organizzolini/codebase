import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagRender } from "./use-tag-render";

describe(useTagRender, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagRender());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "describeTagOption",
      "isNumericFacet",
      "renderTagValue",
    ]);
  });
});
