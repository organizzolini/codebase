import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNodeMenu } from "./use-node-menu";

describe(useNodeMenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNodeMenu());

    expect(result.current).toStrictEqual({
      countPicked: expect.any(Function),
      keepPress: expect.any(Function),
      swallowPress: expect.any(Function),
      toAriaChecked: expect.any(Function),
      toCountBadge: expect.any(Function),
      toCountText: expect.any(Function),
      toggleNodeValues: expect.any(Function),
      toNodeMenuLabel: expect.any(Function),
      toNodeState: expect.any(Function),
      toNodeStates: expect.any(Function),
    });
  });

  const {
    countPicked,
    toAriaChecked,
    toCountBadge,
    toCountText,
    toggleNodeValues,
    toNodeMenuLabel,
    toNodeState,
    toNodeStates,
  } = renderHook(() => useNodeMenu()).result.current;

  describe(toNodeStates, () => {
    it("reads each item as all, some or none of its tags picked", () => {
      expect(
        toNodeStates(["a", "b"], {
          children: ["a"],
          descendants: ["a", "c"],
          leaves: ["c"],
        }),
      ).toStrictEqual({
        children: "checked",
        descendants: "indeterminate",
        leaves: "unchecked",
      });
    });
  });

  describe(toNodeState, () => {
    it("reads all, some or none", () => {
      expect(toNodeState(["a", "b"], ["a", "b"])).toBe("checked");
      expect(toNodeState(["a"], ["a", "b"])).toBe("indeterminate");
      expect(toNodeState(["z"], ["a", "b"])).toBe("unchecked");
    });
  });

  describe(toAriaChecked, () => {
    it("says mixed for some", () => {
      expect(toAriaChecked("indeterminate")).toBe("mixed");
      expect(toAriaChecked("checked")).toBe(true);
      expect(toAriaChecked("unchecked")).toBe(false);
    });
  });

  describe(countPicked, () => {
    it("counts the tags in the picks", () => {
      expect(countPicked(["a", "b", "c"], ["b", "c", "z"])).toBe(2);
    });
  });

  describe(toCountText, () => {
    it("reads picked over total, and nothing for none", () => {
      expect(toCountText(3, 12)).toBe("3/12");
      expect(toCountText(0, 12)).toBeUndefined();
    });
  });

  describe(toCountBadge, () => {
    it("draws a chip for some and nothing for none", () => {
      expect(toCountBadge(0, 2)).toBeNull();
      expect(toCountBadge(1, 3)).toMatchObject({
        props: { children: "1/3" },
      });
    });
  });

  describe(toNodeMenuLabel, () => {
    it("joins the verb and the relation", () => {
      expect(toNodeMenuLabel("Filter", "leaves")).toBe("Filter by leaves");
    });
  });

  describe(toggleNodeValues, () => {
    it("adds the tags once unless all are picked, then clears them", () => {
      expect(toggleNodeValues(["a", "b"], ["b", "c"])).toStrictEqual([
        "a",
        "b",
        "c",
      ]);
      expect(toggleNodeValues(["a", "b", "c"], ["b", "c"])).toStrictEqual([
        "a",
      ]);
    });
  });
});
