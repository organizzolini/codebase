import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowBuilders } from "./use-row-builders";

describe(useRowBuilders, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowBuilders());

    expect(result.current).toStrictEqual({
      buildEventGroups: expect.anything(),
      getLevelIcons: expect.anything(),
      getRangeDates: expect.anything(),
      keepListedGroups: expect.anything(),
      listFirstPath: expect.anything(),
      listGroupIds: expect.anything(),
      listGroupLevels: expect.anything(),
      orderEventGroups: expect.anything(),
      reduceLayoutGroups: expect.anything(),
      toResetKey: expect.anything(),
      toTableRows: expect.anything(),
    });
  });
});
