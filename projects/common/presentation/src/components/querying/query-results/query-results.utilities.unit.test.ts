import { describe, expect, it } from "vitest";

import { toBusyClassName, toError, toIndent } from "./query-results.utilities";

describe("query-results utilities", () => {
  describe(toBusyClassName, () => {
    it("dims only what is busy, keeping its other classes", () => {
      expect(toBusyClassName(true, "row")).toBe("row opacity-50");
      expect(toBusyClassName(true)).toBe("opacity-50");
      expect(toBusyClassName(false, "row")).toBe("row");
    });
  });

  describe(toError, () => {
    it("keeps an Error, and makes one of anything else", () => {
      const error = new Error("Down.");

      expect(toError(error)).toBe(error);
      expect(toError("offline").message).toBe("offline");
    });
  });

  describe(toIndent, () => {
    it("indents by a step and a half rem a depth", () => {
      expect(toIndent(0)).toBe("0.5rem");
      expect(toIndent(2)).toBe("3.5rem");
    });
  });
});
