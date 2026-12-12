import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLinkRule } from "./use-link-rule";

describe(useLinkRule, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLinkRule());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "toLinkRule",
    ]);
  });
});
