import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryMenuItems } from "./use-query-menu-items";

import type { CascaderNode } from "@codebase/presentation";

/** A folder, a leaf, and a tag under two parents. */
const TREE: CascaderNode[] = [
  {
    children: [
      {
        children: [
          { label: "Quintile", value: "quintile" },
          { label: "Biquintile", value: "biquintile" },
        ],
        label: "Harmonic 5",
        value: "harmonic-5",
      },
      {
        children: [
          { label: "Venus", value: "venus@@a" },
          { label: "Mars", value: "mars" },
        ],
        label: "Personal",
        value: "personal",
      },
      {
        children: [{ label: "Venus", value: "venus@@b" }],
        label: "Benefic",
        value: "benefic",
      },
    ],
    label: "Tag",
    value: "field|tag",
  },
];

const {
  findAncestorValues,
  findCascaderItem,
  keepHiddenValues,
  resolveSelectable,
} = renderHook(() => useQueryMenuItems()).result.current;

describe(useQueryMenuItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuItems());

    expect(result.current).toStrictEqual({
      findAncestorValues: expect.any(Function),
      findCascaderItem: expect.any(Function),
      keepHiddenValues: expect.any(Function),
      listOpenBranches: expect.any(Function),
      resolveSelectable: expect.any(Function),
    });
  });

  describe(resolveSelectable, () => {
    it("gives every row to a cascade, and only leaves to anything else", () => {
      expect(resolveSelectable(true, undefined)).toBe("any");
      expect(resolveSelectable(false, undefined)).toBe("leaf");
    });

    it("gives the rows a predicate names, whatever the cascade", () => {
      const predicate = (): boolean => true;

      expect(resolveSelectable(true, predicate)).toBe(predicate);
      expect(resolveSelectable(false, predicate)).toBe(predicate);
    });
  });

  describe(findCascaderItem, () => {
    it("finds a row at any depth, and nothing for a value the list lacks", () => {
      expect(findCascaderItem(TREE, "quintile")?.label).toBe("Quintile");
      expect(findCascaderItem(TREE, "nope")).toBeUndefined();
    });
  });

  describe(keepHiddenValues, () => {
    const items = [
      { children: [{ label: "B", value: "b" }], label: "A", value: "a" },
    ];

    it("adds back the earlier values the list does not offer", () => {
      expect(keepHiddenValues(["b"], ["a", "gone"], items)).toStrictEqual([
        "b",
        "gone",
      ]);
    });

    it("keeps nothing extra when the list offers every earlier value", () => {
      expect(keepHiddenValues(["a"], ["a", "b"], items)).toStrictEqual(["a"]);
    });
  });

  describe(findAncestorValues, () => {
    it("lists the branches above a picked row, outermost first", () => {
      expect(findAncestorValues(TREE, ["quintile"])).toStrictEqual([
        "field|tag",
        "harmonic-5",
      ]);
    });

    it("lists none when nothing is picked", () => {
      expect(findAncestorValues(TREE, [])).toStrictEqual([]);
    });
  });
});
