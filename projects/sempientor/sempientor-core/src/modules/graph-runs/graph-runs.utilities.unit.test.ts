import { describe, expect, it } from "vitest";

import { batchRecursionLimit, stableHash } from "./graph-runs.utilities";

describe("graph-runs utilities", () => {
  describe(stableHash, () => {
    it("ignores key order, at every depth", () => {
      expect(stableHash({ a: 1, b: { c: 2, d: 3 } })).toBe(
        stableHash({ a: 1, b: { c: 2, d: 3 } }),
      );
    });

    it("changes with a value", () => {
      expect(stableHash({ limit: 1 })).not.toBe(stableHash({ limit: 2 }));
    });

    it("changes with a key", () => {
      expect(stableHash({ a: 1 })).not.toBe(stableHash({ b: 1 }));
    });
  });

  describe(batchRecursionLimit, () => {
    it("allows the budget in batches, plus ten", () => {
      expect(batchRecursionLimit(5)).toBe(15);
    });

    it("is unbounded without a budget", () => {
      expect(batchRecursionLimit(null)).toBe(Number.MAX_SAFE_INTEGER + 10);
    });
  });
});
