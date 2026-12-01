import { describe, expect, it } from "vitest";

import {
  toBoxState,
  toggleParentBox,
  toParentItems,
} from "./query-cascader-parent.utilities";

import type { ParentContext } from "./query-cascader.types";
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
const LEAVES = new Map([
  ["lunar", ["new", "full", "apogee"]],
  ["phase", ["new", "full"]],
]);

/**
 * The context of a list where only Phase is a pick of its own.
 */
function contextOf(value: string[]): ParentContext {
  return {
    boxPicksLeaves: false,
    canPick: (node) => node.value !== "lunar",
    leaves: LEAVES,
    onValueChange: () => {},
    split: true,
    value,
  };
}

describe("a parent's box", () => {
  describe(toBoxState, () => {
    it("shows a parent that is no pick ticked only when every leaf is, and partly when some are", () => {
      expect(toBoxState(LUNAR, contextOf([]))).toBe("empty");
      expect(toBoxState(LUNAR, contextOf(["new"]))).toBe("mixed");
      expect(toBoxState(LUNAR, contextOf(["new", "full", "apogee"]))).toBe(
        "checked",
      );
    });

    it("shows a parent that is a pick ticked only when it is itself picked", () => {
      expect(toBoxState(PHASE, contextOf(["phase"]))).toBe("checked");
      expect(toBoxState(PHASE, contextOf(["new", "full"]))).toBe("mixed");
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

    it("changes nothing for a parent that is no pick, unless its box picks its leaves", () => {
      expect(toggleParentBox(LUNAR, contextOf(["new"]))).toStrictEqual(["new"]);
      expect(
        toggleParentBox(LUNAR, { ...contextOf(["new"]), boxPicksLeaves: true }),
      ).toStrictEqual(["new", "full", "apogee"]);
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
});
