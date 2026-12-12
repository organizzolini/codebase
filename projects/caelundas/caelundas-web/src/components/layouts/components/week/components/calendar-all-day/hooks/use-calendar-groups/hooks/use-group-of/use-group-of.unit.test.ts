import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupOf } from "./use-group-of";

describe(useGroupOf, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupOf());

    expect(result.current).toStrictEqual({
      createGroupOf: expect.any(Function),
    });
  });
});
