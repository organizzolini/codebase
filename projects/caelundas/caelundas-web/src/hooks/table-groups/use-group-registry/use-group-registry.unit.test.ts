import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupRegistry } from "./use-group-registry";

const { areSameIds } = renderHook(() => useGroupRegistry()).result.current;

describe(useGroupRegistry, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupRegistry());

    expect(result.current).toStrictEqual({
      areSameIds: expect.any(Function) as unknown,
      registerTableGroups: expect.any(Function) as unknown,
      resetTableGroups: expect.any(Function) as unknown,
    });
  });

  describe(areSameIds, () => {
    it("is true for the same ids in the same order", () => {
      expect(areSameIds(["a", "b"], ["a", "b"])).toBe(true);
      expect(areSameIds([], [])).toBe(true);
    });

    it("is false for other ids, another order, or another length", () => {
      expect(areSameIds(["a", "b"], ["b", "a"])).toBe(false);
      expect(areSameIds(["a"], ["a", "b"])).toBe(false);
      expect(areSameIds(["a"], ["c"])).toBe(false);
    });
  });
});
