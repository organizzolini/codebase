import { describe, expect, it } from "vitest";

import { toGrouping, toPartialNodes, toPicks } from "./group-strip.utilities";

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
});
