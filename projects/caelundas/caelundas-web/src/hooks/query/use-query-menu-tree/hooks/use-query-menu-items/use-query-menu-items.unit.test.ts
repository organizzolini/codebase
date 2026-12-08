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
  resolveExpansion,
  resolveSelectable,
  toExpansion,
  toRows,
} = renderHook(() => useQueryMenuItems()).result.current;

describe(useQueryMenuItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuItems());

    expect(result.current).toStrictEqual({
      findAncestorValues: expect.any(Function),
      findCascaderItem: expect.any(Function),
      keepHiddenValues: expect.any(Function),
      listOpenBranches: expect.any(Function),
      resolveExpansion: expect.any(Function),
      resolveSelectable: expect.any(Function),
      toExpansion: expect.any(Function),
      toRows: expect.any(Function),
    });
  });

  describe(toExpansion, () => {
    it("carries only the expansion props it is given", () => {
      const change = (): void => undefined;

      expect(toExpansion(undefined, undefined, undefined)).toStrictEqual({});
      expect(toExpansion(["a"], ["b"], change)).toStrictEqual({
        defaultExpanded: ["a"],
        expanded: ["b"],
        onExpandedChange: change,
      });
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

  describe(toRows, () => {
    it("marks every row, branches too, as a radio when one is picked", () => {
      const [branch] = toRows(TREE, true);
      const marked: boolean[] = [];

      for (const row of [branch, ...(branch?.children ?? [])]) {
        marked.push(row?.radio === true);
      }

      expect(marked.every(Boolean)).toBe(true);
      expect(TREE[0]?.radio).toBeUndefined();
    });

    it("leaves the rows boxes otherwise", () => {
      expect(toRows(TREE, undefined)).toStrictEqual(TREE);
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

  describe(resolveExpansion, () => {
    const update = (): void => undefined;
    const context = {
      current: ["a"],
      defaultExpanded: ["b"],
      expanded: undefined,
      onExpandedChange: undefined,
      update,
    };

    it("controls a tree by the owner's open branches, so Left can close one", () => {
      expect(resolveExpansion("tree", context)).toStrictEqual({
        expanded: ["a"],
        onExpandedChange: update,
      });
    });

    it("leaves other modes to the props they were given", () => {
      expect(resolveExpansion("columns", context)).toStrictEqual({
        defaultExpanded: ["b"],
      });
    });
  });
});
