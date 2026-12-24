import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryMenuParent } from "./use-query-menu-parent";

import type { ParentContext } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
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
          { label: "Trine", value: "trine" },
        ],
        label: "Major",
        value: "major",
      },
      { label: "Minor", value: "minor" },
    ],
    label: "Aspect",
    value: "aspect",
  },
];

const { listBranchLeaves, toBoxState, toggleParentBox } = renderHook(() =>
  useQueryMenuParent(),
).result.current;

describe(useQueryMenuParent, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuParent());

    expect(result.current).toStrictEqual({
      listBranchLeaves: expect.any(Function),
      toBoxState: expect.any(Function),
      toggleParentBox: expect.any(Function),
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

  describe(listBranchLeaves, () => {
    it("lists the rows beneath each branch that have none beneath them", () => {
      const branches = listBranchLeaves(ASPECTS, () => true);

      expect(branches.get("aspect")).toStrictEqual([
        "square",
        "trine",
        "minor",
      ]);
      expect(branches.get("major")).toStrictEqual(["square", "trine"]);
      expect(branches.has("minor")).toBe(false);
    });

    it("leaves out rows that cannot be picked", () => {
      const branches = listBranchLeaves(
        ASPECTS,
        (node) => node.value !== "trine",
      );

      expect(branches.get("aspect")).toStrictEqual(["square", "minor"]);
    });
  });
});
