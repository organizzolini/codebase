import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableGroups } from "./use-table-groups";

describe(useTableGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableGroups());

    expect(result.current).toStrictEqual({
      countGroupValues: expect.anything(),
      getGroupCounts: expect.anything(),
      getLevelIcons: expect.anything(),
      keepListedGroups: expect.anything(),
      listFirstPath: expect.anything(),
      listGroupIds: expect.anything(),
      listGroupLevels: expect.anything(),
      toResetKey: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useTableGroups());
    const first = result.current;

    rerender();

    expect(result.current.countGroupValues).toBe(first.countGroupValues);
    expect(result.current.getGroupCounts).toBe(first.getGroupCounts);
    expect(result.current.keepListedGroups).toBe(first.keepListedGroups);
    expect(result.current.listGroupIds).toBe(first.listGroupIds);
    expect(result.current.toResetKey).toBe(first.toResetKey);
  });
});
