import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { QueryMenuNode } from "../../../../../../../query-menu-tree/query-menu-tree.types";
import { useGrouping } from "./use-grouping";

const { toChangedPicks, toGrouping, toPartialNodes, toPicks, toPlacedNodes } =
  renderHook(() => useGrouping()).result.current;

describe("group strip utilities", () => {
  describe(toGrouping, () => {
    it("keeps only the filters of its levels, and nothing without levels", () => {
      const filters = ["parity/even", "primes/two"];

      expect(toGrouping({ filters, levels: ["parity"] })).toStrictEqual({
        filters: ["parity/even"],
        levels: ["parity"],
      });
      expect(toGrouping({ filters: [], levels: ["parity"] })).toStrictEqual({
        levels: ["parity"],
      });
      expect(toGrouping({ filters, levels: [] })).toBeUndefined();
    });
  });

  describe(toPartialNodes, () => {
    it("marks the groups a filter narrows", () => {
      const groups = [
        { label: "Parity", value: "parity" },
        { label: "Primes", value: "primes" },
      ];

      expect(
        toPartialNodes(groups, ["primes/two"]).map((node) => node.partial),
      ).toStrictEqual([false, true]);
    });
  });

  describe("a nested group's parent", () => {
    const nested = { children: [], label: "Primes", value: "primes" };
    const category = {
      children: [nested],
      label: "Kinds",
      value: "category:Kinds",
    };

    it.each([
      ["a level", [nested], ["primes"]],
      ["a filter", [nested], ["primes/two"]],
      ["a category's level", [category], ["primes"]],
    ])(
      "reads as partial when %s beneath is picked",
      (_name, children, picked) => {
        const groups = [{ children, label: "Parity", value: "parity" }];

        expect(toPartialNodes(groups, picked)[0]?.partial).toBe(true);
      },
    );
  });

  describe(toPicks, () => {
    const picks = { filters: ["parity/even"], levels: ["parity"] };

    it("widens a narrowed level from its box, and adds or removes others", () => {
      expect(toPicks(picks, "parity")).toStrictEqual({
        filters: [],
        levels: ["parity"],
      });
      expect(toPicks(picks, "primes").levels).toStrictEqual([
        "parity",
        "primes",
      ]);
      expect(
        toPicks({ filters: [], levels: ["parity"] }, "parity").levels,
      ).toStrictEqual([]);
    });

    it("toggles a filter, adding its level", () => {
      expect(toPicks(picks, "primes/two")).toStrictEqual({
        filters: ["parity/even", "primes/two"],
        levels: ["parity", "primes"],
      });
      expect(toPicks(picks, "parity/even").filters).toStrictEqual([]);
    });
  });

  describe(toChangedPicks, () => {
    const none = { filters: [], levels: [] };

    it("adds several groups and filters in any order", () => {
      expect(
        toChangedPicks(
          { filters: ["parity/even"], levels: ["parity"] },
          { added: ["parity/odd", "parity", "primes"], removed: [] },
        ),
      ).toStrictEqual({
        filters: ["parity/odd"],
        levels: ["parity", "primes"],
      });
    });

    it("clears several, a group after its filters", () => {
      const picks = {
        filters: ["parity/even", "parity/odd"],
        levels: ["parity", "primes"],
      };

      expect(
        toChangedPicks(picks, {
          added: [],
          removed: ["primes", "parity/even", "parity/odd"],
        }),
      ).toStrictEqual({ filters: [], levels: ["parity"] });
      expect(toChangedPicks(none, { added: [], removed: [] })).toStrictEqual(
        none,
      );
    });
  });

  describe(toPlacedNodes, () => {
    const leaf = (value: string): { label: string; value: string } => ({
      label: value,
      value,
    });

    it("puts a nested row where its option is, at any depth", () => {
      const parity = {
        children: [
          {
            children: [leaf("parity/loop"), leaf("parity/joins")],
            defaultOpen: true,
            label: "Kinds",
            value: "category:parity/Kinds",
          },
          leaf("parity/unresolved"),
          // What it nests: one in a category of its own, one with no option.
          {
            children: [leaf("loop")],
            defaultOpen: true,
            label: "Cycles",
            value: "category:Cycles",
          },
          leaf("other"),
        ],
        label: "Parity",
        nests: true,
        value: "parity",
      };
      const [placed] = toPlacedNodes([parity]);

      expect(
        placed?.children?.map((node) => [
          node.value,
          node.children?.map((child) => child.value),
        ]),
      ).toStrictEqual([
        ["category:parity/Kinds", ["loop", "parity/joins"]],
        ["parity/unresolved", undefined],
        ["other", undefined],
      ]);
    });
  });

  it("places a nested row under each parent sharing the options", () => {
    const options = [
      { label: "Loop", value: "parity/loop" },
      { label: "Other", value: "parity/other" },
    ];
    const parity = (): QueryMenuNode => ({
      children: [...options, { label: "Loop", value: "loop" }],
      label: "Parity",
      nests: true,
      value: "parity",
    });
    const placed = toPlacedNodes([
      { children: [parity()], label: "A", value: "category:parent:a" },
      { children: [parity()], label: "B", value: "category:parent:b" },
    ]);

    expect(
      placed.map((folder) =>
        folder.children?.[0]?.children?.map((node) => node.value),
      ),
    ).toStrictEqual([
      ["loop", "parity/other"],
      ["loop", "parity/other"],
    ]);
  });
});
