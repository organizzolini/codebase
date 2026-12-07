import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCascaderKeys } from "./use-query-cascader-keys";

import type { CascaderNode } from "@codebase/presentation";

const { findLeftTarget } = renderHook(() => useQueryCascaderKeys()).result
  .current;

describe(useQueryCascaderKeys, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryCascaderKeys());

    expect(result.current).toStrictEqual({
      closeParentOnLeft: expect.any(Function),
      findLeftTarget: expect.any(Function),
    });
  });

  describe(findLeftTarget, () => {
    const nested: CascaderNode[] = [
      {
        children: [
          {
            children: [{ label: "Leaf", value: "leaf" }],
            label: "Inner",
            value: "inner",
          },
          { label: "Sibling", value: "sibling" },
        ],
        label: "Outer",
        value: "outer",
      },
      { label: "Top", value: "top" },
    ];
    const open = ["outer", "inner"];

    it("names the parent of a leaf and how far up it is", () => {
      expect(findLeftTarget(nested, open, 2)).toStrictEqual({
        parent: "inner",
        steps: 1,
      });
    });

    it("names an open branch itself, without moving up", () => {
      expect(findLeftTarget(nested, open, 1)).toStrictEqual({
        parent: "inner",
        steps: 0,
      });
      expect(findLeftTarget(nested, open, 0)).toStrictEqual({
        parent: "outer",
        steps: 0,
      });
    });

    it("names the parent of a closed branch", () => {
      expect(findLeftTarget(nested, ["outer"], 1)).toStrictEqual({
        parent: "outer",
        steps: 1,
      });
    });

    it("counts only the rows drawn", () => {
      expect(findLeftTarget(nested, ["outer"], 2)).toStrictEqual({
        parent: "outer",
        steps: 2,
      });
    });

    it("names none for a closed top-level row or an unknown position", () => {
      expect(findLeftTarget(nested, open, 4)).toBeUndefined();
      expect(findLeftTarget(nested, [], 0)).toBeUndefined();
      expect(findLeftTarget(nested, open, -1)).toBeUndefined();
    });
  });
});
