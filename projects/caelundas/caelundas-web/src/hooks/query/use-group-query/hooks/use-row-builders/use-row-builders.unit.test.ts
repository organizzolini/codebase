import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowBuilders } from "./use-row-builders";

describe(useRowBuilders, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowBuilders());

    expect(result.current).toStrictEqual({
      colorEvents: expect.anything(),
      getLevelIcons: expect.anything(),
      getRangeDates: expect.anything(),
      reduceLayoutGroups: expect.anything(),
      toTableRows: expect.anything(),
    });
  });
});
