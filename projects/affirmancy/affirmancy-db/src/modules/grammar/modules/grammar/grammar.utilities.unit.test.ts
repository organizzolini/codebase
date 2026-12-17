import { describe, expect, it } from "vitest";

import { describeGrammarSlug } from "./grammar.utilities";

describe("grammar utilities", () => {
  describe(describeGrammarSlug, () => {
    it("turns a grammar name into a slug", () => {
      expect(describeGrammarSlug("Past Tense Plural")).toBe(
        "past-tense-plural",
      );
    });
  });
});
