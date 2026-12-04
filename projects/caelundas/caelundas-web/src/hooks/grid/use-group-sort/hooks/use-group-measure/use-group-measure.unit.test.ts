import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupMeasure } from "./use-group-measure";

describe(useGroupMeasure, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupMeasure());

    expect(result.current).toStrictEqual({
      listApplicableSorts: expect.any(Function) as unknown,
      measureGroup: expect.any(Function) as unknown,
      numberTexts: expect.any(Function) as unknown,
    });
  });
});
