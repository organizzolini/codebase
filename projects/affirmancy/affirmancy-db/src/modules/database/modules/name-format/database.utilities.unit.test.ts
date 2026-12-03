import { describe, expect, it } from "vitest";

import { slugify, toTitleCase } from "./database.utilities";

describe("database utilities", () => {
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

  describe(toTitleCase, () => {
    it.each([
      ["queen of cups", "Queen of Cups"],
      ["Wheel Of Fortune", "Wheel of Fortune"],
      ["the fool", "The Fool"],
      ["ace of wands", "Ace of Wands"],
      ["Lower back", "Lower Back"],
      ["strengthen", "Strengthen"],
      ["future in the past", "Future in the Past"],
      ["what to do on", "What to Do On"],
      ["up and up", "Up and Up"],
    ])("turns %s into %s", (name, expectedTitle) => {
      expect(toTitleCase(name)).toBe(expectedTitle);
    });

    it("keeps acronyms, numerals and proper nouns as given", () => {
      expect(toTitleCase("The MC and 3rd House of McDonald")).toBe(
        "The MC and 3rd House of McDonald",
      );
    });

    it("capitalizes after an opening parenthesis and a hyphen", () => {
      expect(toTitleCase("kether (crown)")).toBe("Kether (Crown)");
      expect(toTitleCase("self-care")).toBe("Self-Care");
    });
  });
});
