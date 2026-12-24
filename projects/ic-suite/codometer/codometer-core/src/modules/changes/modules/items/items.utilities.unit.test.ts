import { describe, expect, it } from "vitest";

import { isCounted, matchesAny } from "./items.utilities";

describe("the item utilities", () => {
  describe(matchesAny, () => {
    it.each([
      ["one of them does", ["*.md", "src/*.ts"], true],
      ["none does", ["*.md"], false],
      ["there are none", [], false],
    ])("says whether a path matches any glob when %s", (_, globs, expected) => {
      expect(matchesAny(globs, "src/a.ts")).toBe(expected);
    });
  });

  describe(isCounted, () => {
    it.each([
      ["a file not ignored", "src/a.ts", false, true],
      ["an ignored file", "a.md", false, false],
      ["an ignored file of a type that counts those", "a.md", true, true],
    ])("says whether %s counts", (_, filePath, countsIgnored, expected) => {
      expect(isCounted(["*.md"], { countsIgnored }, filePath)).toBe(expected);
    });
  });
});
