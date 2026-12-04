import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCascader } from "./use-query-cascader";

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
const OFFERED = (node: CascaderNode): boolean =>
  !node.value.startsWith("field|");

const {
  createPickModel,
  findAncestorValues,
  findCascaderItem,
  findFullBranches,
  findLeftTarget,
  keepHiddenValues,
  resolveSelectable,
  settleFullBranches,
  toExpansion,
  toRows,
} = renderHook(() => useQueryCascader()).result.current;

describe(useQueryCascader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryCascader());

    expect(result.current).toStrictEqual({
      closeParentOnLeft: expect.any(Function) as unknown,
      createPickModel: expect.any(Function) as unknown,
      findAncestorValues: expect.any(Function) as unknown,
      findCascaderItem: expect.any(Function) as unknown,
      findFullBranches: expect.any(Function) as unknown,
      findLeftTarget: expect.any(Function) as unknown,
      keepHiddenValues: expect.any(Function) as unknown,
      listOpenBranches: expect.any(Function) as unknown,
      listPostOrder: expect.any(Function) as unknown,
      resolveExpansion: expect.any(Function) as unknown,
      resolveSelectable: expect.any(Function) as unknown,
      settleFullBranches: expect.any(Function) as unknown,
      toExpansion: expect.any(Function) as unknown,
      toRadioItems: expect.any(Function) as unknown,
      toRows: expect.any(Function) as unknown,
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

  describe(findFullBranches, () => {
    it("names a branch whose every offered row is ticked, and no other", () => {
      expect(
        findFullBranches(TREE, ["quintile", "biquintile"], OFFERED),
      ).toStrictEqual(new Set(["harmonic-5"]));
      expect(
        findFullBranches(TREE, ["quintile", "mars"], OFFERED),
      ).toStrictEqual(new Set());
    });

    it("counts a shared row for each parent, so ticking its rows fills both", () => {
      expect(
        findFullBranches(TREE, ["venus@@a", "venus@@b", "mars"], OFFERED),
      ).toStrictEqual(new Set(["benefic", "personal"]));
    });

    it("fills a branch up the tree, and leaves out one already ticked or one that cannot be picked", () => {
      const all = ["quintile", "biquintile", "venus@@a", "venus@@b", "mars"];

      expect(findFullBranches(TREE, all, OFFERED)).toStrictEqual(
        new Set(["benefic", "harmonic-5", "personal"]),
      );
      expect(
        findFullBranches(TREE, [...all, "harmonic-5"], OFFERED),
      ).toStrictEqual(new Set(["benefic", "personal"]));
    });

    it("lets a folder with nothing to pick beneath it fill nothing", () => {
      const folders: CascaderNode[] = [
        { children: [{ label: "B", value: "b" }], label: "A", value: "a" },
      ];

      expect(findFullBranches(folders, ["b"], () => false)).toStrictEqual(
        new Set(),
      );
    });
  });

  describe(settleFullBranches, () => {
    const context = { isOffered: OFFERED, items: TREE };

    it("takes the branches shown ticked back out of the picks", () => {
      expect(
        settleFullBranches(
          ["quintile", "biquintile", "harmonic-5", "mars"],
          new Set(["harmonic-5"]),
          context,
        ),
      ).toStrictEqual(["quintile", "biquintile", "mars"]);
    });

    it("clears the rows of a full branch that was cleared while its rows stayed", () => {
      expect(
        settleFullBranches(
          ["quintile", "biquintile", "mars"],
          new Set(["harmonic-5"]),
          context,
        ),
      ).toStrictEqual(["mars"]);
    });

    it("keeps the rows that stay when one of them was cleared instead", () => {
      expect(
        settleFullBranches(["quintile"], new Set(["harmonic-5"]), context),
      ).toStrictEqual(["quintile"]);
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

  describe(createPickModel, () => {
    const boxes = (value: string[]): ReturnType<typeof createPickModel> =>
      createPickModel(TREE, {
        branchBoxes: true,
        canPick: OFFERED,
        selection: OFFERED,
        value,
      });

    it("shows a branch ticked once every row beneath it is picked", () => {
      expect(boxes(["quintile", "biquintile"]).shown).toStrictEqual([
        "quintile",
        "biquintile",
        "harmonic-5",
      ]);
      expect(boxes(["quintile"]).shown).toStrictEqual(["quintile"]);
    });

    it("reads a branch picked as all its rows", () => {
      expect(boxes(["harmonic-5"]).shown).toStrictEqual([
        "harmonic-5",
        "quintile",
        "biquintile",
      ]);
    });

    it("picks every row beneath a branch pressed, never the branch", () => {
      const model = boxes(["quintile"]);

      expect(model.settle(["quintile", "harmonic-5"])).toStrictEqual([
        "quintile",
        "biquintile",
      ]);
    });

    it("clears every row beneath a ticked branch pressed", () => {
      const model = boxes(["quintile", "biquintile", "mars"]);

      expect(model.settle(["quintile", "biquintile", "mars"])).toStrictEqual([
        "mars",
      ]);
    });

    it("offers a box to a branch above rows that can be picked, not to a folder", () => {
      const { isOffered } = boxes([]);

      expect(isOffered({ label: "Tag", value: "field|tag" })).toBe(true);
      expect(isOffered({ label: "Empty", value: "field|empty" })).toBe(false);
    });

    it("keeps the picks as they were without branch boxes", () => {
      const model = createPickModel(TREE, {
        branchBoxes: false,
        canPick: OFFERED,
        selection: OFFERED,
        value: ["quintile"],
      });

      expect(model.settle(["quintile", "harmonic-5"])).toStrictEqual([
        "quintile",
        "harmonic-5",
      ]);
    });
  });
});
