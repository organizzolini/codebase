import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type {
  QueryMenuNode,
  QueryMenuRow,
} from "../../../../query-menu-tree.types";
import { useOptionChecks } from "./use-option-checks";

const { toChecked, toCounts } = renderHook(() => useOptionChecks()).result
  .current;

// 🔐 Private Constants

const PARITY: QueryMenuNode = {
  children: [
    { label: "Even", value: "even" },
    {
      children: [{ label: "Deep", value: "deep" }],
      label: "Odd",
      value: "odd",
    },
  ],
  label: "Parity",
  value: "parity",
};

describe("query option utilities", () => {
  describe("toChecked", () => {
    it("leaves solo leaves out of a box that picks leaves", () => {
      const row: QueryMenuRow = {
        depth: 0,
        isBranch: true,
        isExpanded: false,
        key: "minutes",
        node: {
          checkable: "leaves",
          children: [
            { label: "Total", value: "total" },
            { label: "Range", solo: true, value: "range" },
          ],
          label: "Minutes",
          value: "minutes",
        },
        parent: undefined,
      };

      expect(toChecked(row, ["total"], undefined)).toBe(true);
    });
  });

  describe("toCounts", () => {
    it("counts the picked leaves beneath a node, and says nothing when none are", () => {
      expect(toCounts(PARITY, ["deep", "prime"])).toBe("1/2");
      expect(toCounts(PARITY, ["prime"])).toBeUndefined();
    });

    it("counts a branch that is picked itself, though never the node", () => {
      const boxed: QueryMenuNode = {
        checkable: true,
        children: [{ ...PARITY, checkable: true }],
        label: "All",
        value: "all",
      };

      expect(toCounts(boxed, ["parity", "all"])).toBe("1/3");
    });

    it("counts a leaf listed twice once", () => {
      const twice = { children: [PARITY, PARITY], label: "T", value: "t" };

      expect(toCounts(twice, ["deep"])).toBe("1/2");
    });
  });
});
