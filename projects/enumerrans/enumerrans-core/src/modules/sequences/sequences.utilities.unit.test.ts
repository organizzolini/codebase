import { describe, expect, it } from "vitest";

import { DEFAULT_SEQUENCE_CAPS } from "./sequences.constants";
import { follow } from "./sequences.utilities";

describe(follow, () => {
  describe("aliquot fates", () => {
    it("tags 220 and 284 as amicable", () => {
      expect(follow(220n, "aliquot", DEFAULT_SEQUENCE_CAPS).tag).toBe(
        "amicable",
      );
      expect(follow(284n, "aliquot", DEFAULT_SEQUENCE_CAPS).tag).toBe(
        "amicable",
      );
    });

    it("tags 12496 as sociable with a cycle of length 5", () => {
      const fate = follow(12496n, "aliquot", DEFAULT_SEQUENCE_CAPS);

      expect(fate.tag).toBe("sociable");
      expect(fate.cycle).toStrictEqual([
        12496n,
        14288n,
        15472n,
        14536n,
        14264n,
      ]);
    });

    it("tags 6 as perfect", () => {
      expect(follow(6n, "aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual({
        capped: false,
        cycle: [6n],
        steps: [6n],
        tag: "perfect",
      });
    });

    it("tags 25 as aspiring, reaching the perfect 6", () => {
      expect(follow(25n, "aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual({
        capped: false,
        cycle: [6n],
        steps: [25n, 6n],
        tag: "aspiring",
      });
    });

    it("tags 562 and 1064 as socially aspiring", () => {
      expect(follow(562n, "aliquot", DEFAULT_SEQUENCE_CAPS).tag).toBe(
        "socially-aspiring",
      );
      expect(follow(1064n, "aliquot", DEFAULT_SEQUENCE_CAPS).tag).toBe(
        "socially-aspiring",
      );
    });

    it("tags 276 as unresolved", () => {
      expect(follow(276n, "aliquot", DEFAULT_SEQUENCE_CAPS).tag).toBe(
        "unresolved",
      );
    });

    it("tags 1 as terminating at 0", () => {
      expect(follow(1n, "aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual({
        capped: false,
        steps: [1n, 0n],
        tag: "terminates",
      });
    });
  });

  describe("quasi-aliquot fates", () => {
    it("tags 48 and 75 as betrothed", () => {
      expect(follow(48n, "quasi-aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual(
        {
          capped: false,
          cycle: [48n, 75n],
          steps: [48n, 75n],
          tag: "betrothed",
        },
      );
    });

    it("tags 1 as quasi-terminating at -1 without factorizing it", () => {
      expect(follow(1n, "quasi-aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual({
        capped: false,
        steps: [1n],
        tag: "quasi-terminates",
      });
    });
  });

  describe("caps", () => {
    it("ends unresolved with capped when a term passes maxValue", () => {
      expect(
        follow(220n, "aliquot", { maxSteps: 1000, maxValue: 250n }),
      ).toStrictEqual({
        capped: true,
        steps: [220n, 284n],
        tag: "unresolved",
      });
    });

    it("ends unresolved with capped when maxSteps is reached", () => {
      expect(
        follow(220n, "aliquot", { maxSteps: 1, maxValue: 1_000_000n }),
      ).toStrictEqual({ capped: true, steps: [220n], tag: "unresolved" });
    });

    it("resolves to a cycle on the last allowed step", () => {
      expect(
        follow(25n, "aliquot", { maxSteps: 2, maxValue: 1_000_000n }),
      ).toStrictEqual({
        capped: false,
        cycle: [6n],
        steps: [25n, 6n],
        tag: "aspiring",
      });
    });

    it("terminates at 0 on the last allowed step", () => {
      expect(
        follow(1n, "aliquot", { maxSteps: 1, maxValue: 1_000_000n }),
      ).toStrictEqual({ capped: false, steps: [1n, 0n], tag: "terminates" });
    });

    it("ends quasi-unresolved with capped when maxSteps is reached", () => {
      expect(
        follow(48n, "quasi-aliquot", { maxSteps: 1, maxValue: 1_000_000n }),
      ).toStrictEqual({ capped: true, steps: [48n], tag: "quasi-unresolved" });
    });
  });
});
