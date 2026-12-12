import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTree } from "./use-tag-tree";

describe(useTagTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTree());

    expect(result.current).toStrictEqual({
      buildTagTree: expect.any(Function),
    });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useTagTree());
    const first = result.current;

    rerender();

    expect(result.current.buildTagTree).toBe(first.buildTagTree);
  });

  describe("buildTagTree", () => {
    it("nests each tag under the one before it by depth", () => {
      const { buildTagTree } = renderHook(() => useTagTree()).result.current;
      const roots = buildTagTree(
        [
          { label: "A", value: "a" },
          { label: "B", value: "b" },
          { label: "C", value: "c" },
        ],
        [0, 1, 0],
      );

      expect(roots.map((root) => root.id)).toStrictEqual(["a", "c"]);
      expect(roots[0]?.children.map((child) => child.id)).toStrictEqual(["b"]);
    });

    it("never nests deeper than the tags above allow", () => {
      const { buildTagTree } = renderHook(() => useTagTree()).result.current;
      const roots = buildTagTree([{ label: "A", value: "a" }], [3]);

      expect(roots).toHaveLength(1);
      expect(roots[0]?.depth).toBe(0);
    });
  });
});
