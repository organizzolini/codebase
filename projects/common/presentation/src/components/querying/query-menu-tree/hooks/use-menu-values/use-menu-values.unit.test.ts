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
});
