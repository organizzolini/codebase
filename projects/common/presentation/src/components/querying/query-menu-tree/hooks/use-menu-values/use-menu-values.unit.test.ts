import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMenuValues } from "./use-menu-values";

import type { QueryMenuNode } from "../../query-menu-tree.types";

const { listLeaves, toggleValue } = renderHook(() => useMenuValues()).result
  .current;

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

describe("query-menu-tree utilities", () => {
  describe(listLeaves, () => {
    it("lists the leaves at or beneath a node", () => {
      expect(listLeaves(PARITY).map((leaf) => leaf.value)).toStrictEqual([
        "even",
        "deep",
      ]);
      expect(listLeaves({ label: "A", value: "a" })).toHaveLength(1);
    });

    it("lists no option for a branch that holds none", () => {
      expect(
        listLeaves({ children: [], label: "Empty", value: "empty" }),
      ).toStrictEqual([]);
    });
  });

  describe(toggleValue, () => {
    it("adds a value, or removes it when present", () => {
      expect(toggleValue(["a"], "b")).toStrictEqual(["a", "b"]);
      expect(toggleValue(["a", "b"], "a")).toStrictEqual(["b"]);
    });
  });

  describe("query option utilities", () => {
    const { toCounts } = renderHook(() => useMenuValues()).result.current;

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
});
