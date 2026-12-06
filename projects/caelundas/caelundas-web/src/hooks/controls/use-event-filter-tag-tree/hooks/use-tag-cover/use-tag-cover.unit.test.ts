import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagCover } from "./use-tag-cover";

describe(useTagCover, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagCover());

    expect(result.current).toStrictEqual({
      coverLeaves: expect.anything(),
      fillFromLeaves: expect.anything(),
      readPicks: expect.anything(),
      setLeavesById: expect.anything(),
    });
  });
});
