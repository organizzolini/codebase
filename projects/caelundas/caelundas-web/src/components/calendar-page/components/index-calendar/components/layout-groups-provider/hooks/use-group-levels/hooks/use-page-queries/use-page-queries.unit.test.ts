import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePageQueries } from "./use-page-queries";

describe(usePageQueries, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePageQueries());

    expect(result.current).toStrictEqual({
      groupPageOptions: expect.any(Function),
      listPageQueries: expect.any(Function),
    });
  });
});
