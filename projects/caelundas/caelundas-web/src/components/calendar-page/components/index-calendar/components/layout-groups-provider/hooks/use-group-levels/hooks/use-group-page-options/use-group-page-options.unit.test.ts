import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupPageOptions } from "./use-group-page-options";

describe(useGroupPageOptions, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupPageOptions());

    expect(result.current).toStrictEqual({
      groupPageOptions: expect.any(Function),
      toGroupPagesOptions: expect.any(Function),
    });
  });
});
