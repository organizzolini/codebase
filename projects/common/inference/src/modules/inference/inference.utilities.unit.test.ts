import { describe, expect, it } from "vitest";

import { addUsage, isServerFailure } from "./inference.utilities";

describe("inference utilities", () => {
  describe(addUsage, () => {
    it("sums two token counts", () => {
      expect(
        addUsage(
          { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
          { inputTokens: 10, outputTokens: 20, totalTokens: 30 },
        ),
      ).toStrictEqual({ inputTokens: 11, outputTokens: 22, totalTokens: 33 });
    });
  });

  describe(isServerFailure, () => {
    it.each([
      [{ status: 503 }, true],
      [{ response: { status: 500 } }, true],
      [{ status: 429 }, false],
      [{ status: 400 }, false],
      [new Error("no status"), false],
      ["text", false],
      [null, false],
    ])("reads %j as %s", (error, expected) => {
      expect(isServerFailure(error)).toBe(expected);
    });
  });
});
