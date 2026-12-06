import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupRules } from "./use-group-rules";

describe(useGroupRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupRules());

    expect(result.current).toStrictEqual({
      applyGroupRules: expect.any(Function),
    });
  });
});
