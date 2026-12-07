import { describe, expect, it } from "vitest";

import { addUsage } from "./inference.utilities";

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
});
