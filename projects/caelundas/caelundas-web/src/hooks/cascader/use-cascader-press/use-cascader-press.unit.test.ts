import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCascaderPress } from "./use-cascader-press";

import type { ParentContext } from "../../../components/calendar-query/query-cascader/query-cascader.types";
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
    canPick: (node) => node.value !== "lunar",
    leaves: LEAVES,
    onValueChange: () => {},
    split: true,
    value,
  };
}

const { toBoxState, toCountBadge, toggleParentBox, toParentItems } = renderHook(
  () => useCascaderPress(),
).result.current;

describe(useCascaderPress, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCascaderPress());

    expect(result.current).toStrictEqual({
      createPressHandlers: expect.any(Function) as unknown,
      keepParentPicks: expect.any(Function) as unknown,
      toBoxState: expect.any(Function) as unknown,
      toCountBadge: expect.any(Function) as unknown,
      toggleParentBox: expect.any(Function) as unknown,
      toParentItems: expect.any(Function) as unknown,
      toPickModel: expect.any(Function) as unknown,
      toRowItems: expect.any(Function) as unknown,
      toRowLabel: expect.any(Function) as unknown,
      toSharedProperties: expect.any(Function) as unknown,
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

  describe(toCountBadge, () => {
    it("counts the leaves picked over all of them, and draws nothing for none", () => {
      expect(toCountBadge(0, 2)).toBeNull();
      expect(toCountBadge(1, 3)).toMatchObject({
        props: { children: "1/3" },
      });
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
