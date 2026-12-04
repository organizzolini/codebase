import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFoldStrip } from "./use-fold-strip";

describe(useFoldStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFoldStrip());

    expect(result.current).toStrictEqual({
      createStripFolds: expect.any(Function) as unknown,
      formatFoldCount: expect.any(Function) as unknown,
      toFoldedStrip: expect.any(Function) as unknown,
    });
  });
});
