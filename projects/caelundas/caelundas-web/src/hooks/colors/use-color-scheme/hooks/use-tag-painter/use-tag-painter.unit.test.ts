import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagPainter } from "./use-tag-painter";

describe(useTagPainter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagPainter());

    expect(result.current).toStrictEqual({
      paintTags: expect.any(Function) as unknown,
      paintValues: expect.any(Function) as unknown,
    });
  });
});
