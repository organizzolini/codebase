import { describe, expect, it } from "vitest";

import { restoredStems } from "./discover-affixes.utilities";

describe("discover affixes utilities", () => {
  describe(restoredStems, () => {
    it("restores a silent e: bak becomes bake", () => {
      expect(restoredStems("bak", "suffix")).toContain("bake");
    });

    it("undoubles a consonant: napp becomes nap", () => {
      expect(restoredStems("napp", "suffix")).toContain("nap");
    });

    it("turns a final i into y: happi becomes happy", () => {
      expect(restoredStems("happi", "suffix")).toContain("happy");
    });

    it("keeps the stem itself first, so kind stays kind", () => {
      expect(restoredStems("kind", "suffix")[0]).toBe("kind");
    });

    it("lists the candidates in order without repeating one", () => {
      expect(restoredStems("napp", "suffix")).toStrictEqual([
        "napp",
        "nappe",
        "nap",
      ]);
      expect(restoredStems("bak", "suffix")).toStrictEqual(["bak", "bake"]);
    });

    it("leaves a prefix's stem alone", () => {
      expect(restoredStems("bak", "prefix")).toStrictEqual(["bak"]);
    });
  });
});
