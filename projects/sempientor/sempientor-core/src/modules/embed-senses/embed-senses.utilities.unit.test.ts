import { describe, expect, it } from "vitest";

import { EmbeddingWidthError } from "./embed-senses.constants";
import {
  assertVectorWidth,
  senseDocument,
  vectorLiteral,
} from "./embed-senses.utilities";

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

  describe(vectorLiteral, () => {
    it("writes the numbers in brackets, comma separated", () => {
      expect.hasAssertions();
      expect(vectorLiteral([0.5, -1, 0])).toBe("[0.5,-1,0]");
    });
  });

  describe(assertVectorWidth, () => {
    it("accepts vectors of the width and refuses one of another", () => {
      expect.hasAssertions();
      expect(() => {
        assertVectorWidth(
          [
            [1, 2],
            [3, 4],
          ],
          2,
        );
      }).not.toThrow();
      expect(() => {
        assertVectorWidth([[1, 2], [3]], 2);
      }).toThrow(EmbeddingWidthError);
    });
  });
});
