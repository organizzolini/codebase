import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupStrip } from "./use-group-strip";

describe(useGroupStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStrip());

    expect(result.current).toStrictEqual({
      createTagParent: expect.any(Function) as unknown,
      getCollapseHandlers: expect.any(Function) as unknown,
      getGroupHint: expect.any(Function) as unknown,
      hasGroupRows: expect.any(Function) as unknown,
      labelGroupLevel: expect.any(Function) as unknown,
      levelKey: expect.any(Function) as unknown,
      toGrouping: expect.any(Function) as unknown,
      toGroupingChange: expect.any(Function) as unknown,
      toGroupValue: expect.any(Function) as unknown,
      wantLevels: expect.any(Function) as unknown,
    });
  });
});
