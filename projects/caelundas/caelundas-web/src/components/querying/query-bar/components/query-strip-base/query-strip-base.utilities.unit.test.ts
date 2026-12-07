import { describe, expect, it } from "vitest";

import { parseFoldedStrips, toFoldSearch } from "./query-strip-base.utilities";

describe("strip fold", () => {
  describe(parseFoldedStrips, () => {
    it("reads a comma-separated list in the strips' order", () => {
      expect(parseFoldedStrips("sort,select")).toStrictEqual([
        "select",
        "sort",
      ]);
    });

    it("ignores unknown names, repeats and anything that is not text", () => {
      expect(parseFoldedStrips("group,nope,group")).toStrictEqual(["group"]);
      expect(parseFoldedStrips(["group"])).toStrictEqual([]);
      expect(parseFoldedStrips(undefined)).toStrictEqual([]);
    });
  });

  describe(toFoldSearch, () => {
    it("joins the strips, and drops the parameter when none are folded", () => {
      expect(toFoldSearch(["select", "group"])).toBe("select,group");
      expect(toFoldSearch([])).toBeUndefined();
    });
  });
});
