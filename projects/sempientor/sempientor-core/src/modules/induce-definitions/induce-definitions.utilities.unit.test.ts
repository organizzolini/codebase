import { describe, expect, it } from "vitest";

import { MAX_GLOSS_LENGTH } from "./induce-definitions.constants";
import {
  affixLabel,
  definitionPrompt,
  inducedVersion,
  isTimeout,
  shortenGloss,
} from "./induce-definitions.utilities";

describe("induce definitions utilities", () => {
  describe(affixLabel, () => {
    it.each([
      ["un", "prefix", "un-"],
      ["er", "suffix", "-er"],
      ["s", "infix", "s"],
    ])("writes %s as a %s: %s", (form, kind, label) => {
      expect(affixLabel(form, kind)).toBe(label);
    });
  });

  describe(inducedVersion, () => {
    it("appends the prompt version to the model's", () => {
      expect(inducedVersion("openrouter-v1")).toBe("openrouter-v1+prompt-2");
    });
  });

  describe(isTimeout, () => {
    it.each([
      [new DOMException("The operation timed out", "TimeoutError"), true],
      [new DOMException("The operation was aborted", "AbortError"), false],
      [new Error("TimeoutError"), false],
      ["TimeoutError", false],
    ])("reads %s as a timeout: %s", (error, expected) => {
      expect(isTimeout(error)).toBe(expected);
    });
  });

  describe(shortenGloss, () => {
    it("puts a gloss on one line and leaves a short one whole", () => {
      expect(shortenGloss("  to  undo\n a thing ")).toBe("to undo a thing");
    });

    it("cuts a long gloss to the limit with an ellipsis", () => {
      const shortened = shortenGloss("a".repeat(MAX_GLOSS_LENGTH + 30));

      expect(shortened).toHaveLength(MAX_GLOSS_LENGTH);
      expect(shortened.endsWith("…")).toBe(true);
    });
  });

  describe(definitionPrompt, () => {
    const evidence = {
      form: "un",
      kind: "prefix",
      totalWords: 3,
      words: [
        {
          glosses: ["not fair", "not just"],
          lemma: "unfair",
          partOfSpeech: "adj",
        },
        { glosses: [], lemma: "unkind", partOfSpeech: "adj" },
      ],
    };

    it("names the affix, counts the words shown and lists each with its glosses", () => {
      const prompt = definitionPrompt(evidence);

      expect(prompt).toContain('English prefix "un-"');
      expect(prompt).toContain("(2 of 3)");
      expect(prompt).toContain("- unfair (adj): not fair; not just");
      expect(prompt).toContain("- unkind (adj): no gloss");
    });

    it("gives the same text for the same evidence", () => {
      expect(definitionPrompt(evidence)).toBe(
        definitionPrompt({ ...evidence }),
      );
    });
  });
});
