import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryMenuPicks } from "./use-query-menu-picks";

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

const { createPickModel, findFullBranches, settleFullBranches } = renderHook(
  () => useQueryMenuPicks(),
).result.current;

describe(useQueryMenuPicks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuPicks());

    expect(result.current).toStrictEqual({
      createPickModel: expect.any(Function),
      findFullBranches: expect.any(Function),
      settleFullBranches: expect.any(Function),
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

    it("skips plain folders, radio branches, and action rows when building branch boxes", () => {
      const nodes: CascaderNode[] = [
        {
          children: [{ data: { action: true }, label: "Go", value: "go" }],
          data: { folder: true },
          label: "Actions",
          value: "actions",
        },
        {
          children: [{ label: "Sub", value: "sub" }],
          label: "Radio branch",
          radio: true,
          value: "radio-branch",
        },
      ];
      const model = createPickModel(nodes, {
        branchBoxes: true,
        canPick: (node) =>
          node.value === "radio-branch" || (node.children ?? []).length === 0,
        selection: () => true,
        value: ["sub"],
      });

      expect(
        model.isOffered({
          children: [{ data: { action: true }, label: "Go", value: "go" }],
          data: { folder: true },
          label: "Actions",
          value: "actions",
        }),
      ).toBe(false);
      expect(
        model.isOffered({ label: "Radio branch", value: "radio-branch" }),
      ).toBe(true);
      expect(model.shown).toStrictEqual(["sub"]);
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
