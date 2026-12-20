import { describe, expect, it } from "vitest";

import { slugify } from "./database-seeding.utilities";

describe("database seeding utilities", () => {
  describe(slugify, () => {
    it.each([
      ["Queen of Cups", "queen-of-cups"],
      ["The Fool", "the-fool"],
      ["Kether (Crown)", "kether-crown"],
      ["Café au Lait", "cafe-au-lait"],
      ["  Spaced   Out!  ", "spaced-out"],
      ["Ace--of__Wands", "ace-of-wands"],
      ["Third Eye Chakra (Ajna)", "third-eye-chakra-ajna"],
      ["Rank 10 & 11", "rank-10-11"],
    ])("turns %s into %s", (name, expectedSlug) => {
      expect(slugify(name)).toBe(expectedSlug);
    });

    it("returns an empty slug when nothing alphanumeric remains", () => {
      expect(slugify("!!!")).toBe("");
    });

    it("is idempotent", () => {
      expect(slugify(slugify("Wheel of Fortune"))).toBe("wheel-of-fortune");
    });
  });
});
