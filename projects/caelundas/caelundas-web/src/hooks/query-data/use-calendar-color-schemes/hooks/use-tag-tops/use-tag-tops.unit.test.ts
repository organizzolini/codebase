import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagTops } from "./use-tag-tops";

import type { TagNode } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

const FIELD = {
  id: "tag",
  label: "Tag",
  options: [
    { label: "A", value: "a" },
    { label: "B", value: "b" },
    { label: "C", value: "c" },
  ],
};
const NODE = (
  id: string,
  depth: number,
  children: TagNode[] = [],
): TagNode => ({ children, depth, id, label: id.toUpperCase() });
const ROOTS = [NODE("a", 0, [NODE("b", 1, [NODE("c", 2)])])];
const TREE = { depths: [0, 1, 2], field: FIELD as never, roots: ROOTS };

describe(useTagTops, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagTops());

    expect(result.current).toStrictEqual({ pickTops: expect.any(Function) });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useTagTops());
    const first = result.current;

    rerender();

    expect(result.current.pickTops).toBe(first.pickTops);
  });

  describe("pickTops", () => {
    it("takes the tags the level picks", () => {
      const { pickTops } = renderHook(() => useTagTops()).result.current;

      expect([...pickTops({ field: "tag", tags: ["c"] }, TREE)]).toStrictEqual([
        "c",
      ]);
    });

    it("takes the tags at the depth of the level when it has no parent", () => {
      const { pickTops } = renderHook(() => useTagTops()).result.current;

      expect([...pickTops({ depth: 2, field: "tag" }, TREE)]).toStrictEqual([
        "b",
      ]);
      expect([...pickTops({ field: "tag" }, TREE)]).toStrictEqual(["a"]);
    });

    it("takes the children of the parent at any depth", () => {
      const { pickTops } = renderHook(() => useTagTops()).result.current;

      expect([...pickTops({ field: "tag", parent: "b" }, TREE)]).toStrictEqual([
        "c",
      ]);
      expect([...pickTops({ field: "tag", parent: "a" }, TREE)]).toStrictEqual([
        "b",
      ]);
    });
  });
});
