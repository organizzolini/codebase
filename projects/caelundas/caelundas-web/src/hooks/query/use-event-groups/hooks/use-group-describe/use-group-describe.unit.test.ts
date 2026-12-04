import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupDescribe } from "./use-group-describe";

describe(useGroupDescribe, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupDescribe());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "describeGroup",
      "toGroupNodes",
    ]);
  });
});
