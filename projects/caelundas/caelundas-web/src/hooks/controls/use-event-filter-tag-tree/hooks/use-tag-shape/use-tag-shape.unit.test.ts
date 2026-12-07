import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagShape } from "./use-tag-shape";

describe(useTagShape, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagShape());

    expect(result.current).toStrictEqual({
      leafIdsIn: expect.anything(),
      measureTags: expect.anything(),
      numberAt: expect.anything(),
      readTagRelations: expect.anything(),
    });
  });
});
