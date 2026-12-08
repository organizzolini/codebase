import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCascaderParent } from "./use-query-cascader-parent";

import type { ParentContext } from "../../../../../../../components/controls/query-cascader/query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

const PHASE: CascaderNode = {
  children: [
    { label: "New", value: "new" },
    { label: "Full", value: "full" },
  ],
  label: "Phase",
  value: "phase",
};
const LUNAR: CascaderNode = {
  children: [PHASE, { label: "Apogee", value: "apogee" }],
  label: "Lunar",
  value: "lunar",
};

/**
 * The context of a list where only Phase is a pick of its own.
 */
function contextOf(value: string[]): ParentContext {
  return {
    canPick: (node) => node.value !== "lunar",
    onValueChange: () => {},
    value,
  };
}

const ASPECTS: CascaderNode[] = [
  {
    children: [
      {
        children: [
          { label: "Square", value: "square" },
          { label: "Trine", value: "trine@@a" },
        ],
        label: "Major",
        value: "major",
      },
      { label: "Minor", value: "minor" },
      { label: "Trine", value: "trine@@b" },
    ],
    label: "Aspect",
    value: "aspect",
  },
];

const {
  listBranchRelations,
  toBoxState,
  toggleParentBox,
  toNodeMenuItems,
  toParentItems,
} = renderHook(() => useQueryCascaderParent()).result.current;

describe(useQueryCascaderParent, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryCascaderParent());

    expect(result.current).toStrictEqual({
      listBranchRelations: expect.any(Function),
      toBoxState: expect.any(Function),
      toggleParentBox: expect.any(Function),
      toNodeMenuItems: expect.any(Function),
      toParentItems: expect.any(Function),
      withNodeMenus: expect.any(Function),
    });
  });

  describe(toBoxState, () => {
    it("shows a parent that is no pick empty, whatever is picked beneath it", () => {
      expect(toBoxState(LUNAR, contextOf([]))).toBe("empty");
      expect(toBoxState(LUNAR, contextOf(["new"]))).toBe("empty");
      expect(toBoxState(LUNAR, contextOf(["new", "full", "apogee"]))).toBe(
        "empty",
      );
    });

    it("shows a parent that is a pick ticked only when it is itself picked", () => {
      expect(toBoxState(PHASE, contextOf(["phase"]))).toBe("checked");
      expect(toBoxState(PHASE, contextOf(["new", "full"]))).toBe("empty");
      expect(toBoxState(PHASE, contextOf([]))).toBe("empty");
    });
  });

  describe(toggleParentBox, () => {
    it("ticks and clears a parent that is a pick, leaving the rest", () => {
      expect(toggleParentBox(PHASE, contextOf(["apogee"]))).toStrictEqual([
        "apogee",
        "phase",
      ]);
      expect(
        toggleParentBox(PHASE, contextOf(["phase", "apogee"])),
      ).toStrictEqual(["apogee"]);
    });

    it("never empties a list of one row with its own box", () => {
      expect(
        toggleParentBox({ ...PHASE, radio: true }, contextOf(["phase"])),
      ).toStrictEqual(["phase"]);
    });

    it("changes nothing for a parent that is no pick", () => {
      expect(toggleParentBox(LUNAR, contextOf(["new"]))).toStrictEqual(["new"]);
    });
  });

  describe(toParentItems, () => {
    it("leaves a leaf as it is and gives a parent a box in its icon", () => {
      const [lunar] = toParentItems([LUNAR], contextOf([]));

      expect(lunar?.icon).toBeDefined();
      expect(lunar?.children?.[1]).toStrictEqual({
        label: "Apogee",
        value: "apogee",
      });
    });
  });

  describe(toNodeMenuItems, () => {
    const RELATION = new Map([
      ["x", { children: [], descendants: [], leaves: [] }],
    ]);
    const context = {
      onValueChange: () => undefined,
      relations: RELATION,
      value: [],
      verb: "Group",
    };

    it("gives a branch a node menu beside its count", () => {
      const [row] = toNodeMenuItems([{ label: "X", value: "x" }], context);

      expect(row?.trailing).toBeDefined();
      expect(row?.children).toStrictEqual([]);
    });

    it("draws no menu without a verb, only the count", () => {
      const [row] = toNodeMenuItems([{ label: "X", value: "x" }], {
        ...context,
        verb: undefined,
      });

      expect(row?.trailing).toBeDefined();
    });

    it("leaves a row with no relation as it is", () => {
      const node = { label: "Y", value: "y" };

      expect(toNodeMenuItems([node], context)).toStrictEqual([node]);
    });
  });

  describe(listBranchRelations, () => {
    it("lists each branch's children, descendants and leaves, a tag once", () => {
      const relations = listBranchRelations(ASPECTS, () => true);

      expect(relations.get("aspect")).toStrictEqual({
        children: ["major", "minor", "trine@@b"],
        descendants: ["major", "square", "trine@@a", "minor"],
        leaves: ["square", "trine@@a", "minor"],
      });
      expect(relations.get("major")?.leaves).toStrictEqual([
        "square",
        "trine@@a",
      ]);
      expect(relations.has("minor")).toBe(false);
    });

    it("leaves out rows that cannot be picked", () => {
      const relations = listBranchRelations(
        ASPECTS,
        (node) => node.value !== "major",
      );

      expect(relations.get("aspect")?.children).toStrictEqual([
        "minor",
        "trine@@b",
      ]);
    });
  });
});
