import { describe, expect, it } from "vitest";

import { typedObjectKeys } from "./caelundas.utilities";

describe("caelundas utilities", () => {
  describe(typedObjectKeys, () => {
    it("returns the keys of an object in insertion order", () => {
      expect(typedObjectKeys({ first: 1, second: 2 })).toStrictEqual([
        "first",
        "second",
      ]);
    });

    it("returns no keys for an empty object", () => {
      expect(typedObjectKeys({})).toStrictEqual([]);
    });
  });
});
