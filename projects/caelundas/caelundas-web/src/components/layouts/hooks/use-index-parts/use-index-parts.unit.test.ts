import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useIndexParts } from "./use-index-parts";

describe(useIndexParts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useIndexParts());

    expect(result.current).toStrictEqual({
      getDefaultLayout: expect.anything(),
      isWideViewport: expect.anything(),
      readTimeZone: expect.anything(),
      subscribeToViewport: expect.anything(),
    });
  });
});
