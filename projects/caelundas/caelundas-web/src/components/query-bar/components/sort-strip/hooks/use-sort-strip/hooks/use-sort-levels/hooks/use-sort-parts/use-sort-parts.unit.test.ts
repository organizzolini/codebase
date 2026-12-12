import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSortParts } from "./use-sort-parts";

describe(useSortParts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortParts());

    expect(result.current).toStrictEqual({
      isOfferedRow: expect.anything(),
      moveListItem: expect.anything(),
      resolveMetrics: expect.anything(),
    });
  });
});
