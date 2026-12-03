import { describe, expect, it } from "vitest";

import { describeError } from "./batch.utilities";

describe("batch utilities", () => {
  describe(describeError, () => {
    it("gives an error's message", () => {
      expect(describeError(new Error("spawn ENOENT"))).toBe("spawn ENOENT");
    });

    it.each([
      ["a string", "boom", "boom"],
      ["a number", 7, "7"],
      ["an object with no message", { code: 1 }, "[object Object]"],
    ])(
      "describes %s that was thrown in place of an error",
      (_name, thrown, expected) => {
        expect(describeError(thrown)).toBe(expected);
      },
    );
  });
});
