import { describe, expect, it } from "vitest";

import { senseDocument } from "./embed-senses.utilities";

describe("embed-senses utilities", () => {
  describe(senseDocument, () => {
    it("writes the headword, then the part of speech in parentheses, then the gloss", () => {
      expect.hasAssertions();
      expect(
        senseDocument({
          gloss: "To trace the outline of.",
          lemma: "describe",
          partOfSpeech: "verb",
        }),
      ).toBe("describe (verb): To trace the outline of.");
    });
  });
});
