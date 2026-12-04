import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelDescribe } from "./use-level-describe";

describe(useLevelDescribe, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelDescribe());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "describeLevel",
      "scopeLevel",
    ]);
  });
});
