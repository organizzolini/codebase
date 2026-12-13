import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableGroups } from "./use-table-groups";

describe(useTableGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableGroups());

    expect(result.current).toStrictEqual({
      getLevelIcons: expect.anything(),
      keepListedGroups: expect.anything(),
    });
  });
});
