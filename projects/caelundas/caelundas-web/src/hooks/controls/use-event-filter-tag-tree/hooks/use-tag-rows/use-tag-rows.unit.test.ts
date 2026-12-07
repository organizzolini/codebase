import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagRows } from "./use-tag-rows";

describe(useTagRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagRows());

    expect(result.current).toStrictEqual({
      toTagTreeRows: expect.anything(),
    });
  });
});
