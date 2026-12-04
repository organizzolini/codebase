import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderSplit } from "./use-cascader-split";

import type { CascaderNode } from "@codebase/presentation";

const PLANET: CascaderNode = {
  children: [
    {
      children: [{ label: "Jupiter", value: "jupiter" }],
      label: "Inner",
      value: "inner",
    },
    { label: "Neptune", value: "neptune" },
  ],
  label: "Planet",
  value: "planet",
};
const TREE: CascaderNode[] = [PLANET];
const canPick = (): boolean => true;

const { createTagPickModel, isSplitFull, listBranchLeaves, toggleSplit } =
  renderHook(() => useCascaderSplit()).result.current;

describe(useCascaderSplit, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderSplit());

    expect(result.current).toStrictEqual({
      countPicked: expect.any(Function) as unknown,
      createTagPickModel: expect.any(Function) as unknown,
      isSplitFull: expect.any(Function) as unknown,
      listBranchLeaves: expect.any(Function) as unknown,
      toggleSplit: expect.any(Function) as unknown,
      toSplitItems: expect.any(Function) as unknown,
    });
  });

  it("lists the leaves beneath each branch, never the branches between", () => {
    expect(listBranchLeaves(TREE, canPick)).toStrictEqual(
      new Map([
        ["inner", ["jupiter"]],
        ["planet", ["jupiter", "neptune"]],
      ]),
    );
  });

  it("counts a tag beneath a branch more than once as one leaf", () => {
    const aries: CascaderNode = { label: "Aries", value: "aries@@Zodiac" };
    const again: CascaderNode = { label: "Aries", value: "aries@@Fire" };
    const tree: CascaderNode[] = [
      {
        children: [
          { children: [aries], label: "Signs", value: "signs" },
          { children: [again], label: "Fire", value: "fire" },
        ],
        label: "Zodiac",
        value: "zodiac",
      },
    ];

    expect(listBranchLeaves(tree, canPick).get("zodiac")).toStrictEqual([
      "aries@@Zodiac",
    ]);
  });

  describe(isSplitFull, () => {
    it("is full only when every leaf is picked, whatever the branch itself is", () => {
      expect(isSplitFull(["jupiter", "neptune"], ["jupiter"])).toBe(false);
      expect(isSplitFull(["jupiter", "neptune"], ["jupiter", "neptune"])).toBe(
        true,
      );
      expect(isSplitFull([], ["planet"])).toBe(false);
    });
  });

  describe(toggleSplit, () => {
    it("picks every leaf, leaving the branch's own pick as it is", () => {
      expect(toggleSplit(["jupiter", "neptune"], ["planet"])).toStrictEqual([
        "planet",
        "jupiter",
        "neptune",
      ]);
      expect(toggleSplit(["jupiter", "neptune"], [])).toStrictEqual([
        "jupiter",
        "neptune",
      ]);
    });

    it("clears every leaf when all were picked, leaving the branch's own pick", () => {
      expect(
        toggleSplit(["jupiter", "neptune"], ["planet", "jupiter", "neptune"]),
      ).toStrictEqual(["planet"]);
    });
  });

  describe(createTagPickModel, () => {
    const model = (value: string[]): ReturnType<typeof createTagPickModel> =>
      createTagPickModel({ canPick, value });

    it("shows only the picks, a branch ticked just when it is picked itself", () => {
      expect(model(["jupiter", "neptune"]).shown).toStrictEqual([
        "jupiter",
        "neptune",
      ]);
      expect(model(["planet"]).shown).toStrictEqual(["planet"]);
    });

    it("settles a press as the values given, a branch's box never bringing its leaves", () => {
      expect(model([]).settle(["planet"])).toStrictEqual(["planet"]);
    });

    it("offers a box to a row that can be picked, branch or leaf", () => {
      expect(model([]).isOffered(PLANET)).toBe(true);
    });

    it("offers none to a branch that cannot be picked", () => {
      const only = (node: CascaderNode): boolean => node.value !== "planet";

      expect(
        createTagPickModel({ canPick: only, value: [] }).isOffered(PLANET),
      ).toBe(false);
    });
  });
});
