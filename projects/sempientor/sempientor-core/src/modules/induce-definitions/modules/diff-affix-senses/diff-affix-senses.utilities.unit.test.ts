import { describe, expect, it } from "vitest";

import { agreement, matchSenses } from "./diff-affix-senses.utilities";

describe("diff affix senses utilities", () => {
  describe(agreement, () => {
    it("is the shared share of all content words", () => {
      expect(agreement("reverses an action", "inverse of an action")).toBe(
        1 / 3,
      );
      expect(agreement("not", "not")).toBe(1);
    });

    it("ignores case, repeats, stop words, short words and digits", () => {
      expect(
        agreement("The Inverse of 1 action, INVERSE", "inverse action"),
      ).toBe(1);
    });

    it("is zero when either text has no content words", () => {
      expect(agreement("of", "of")).toBe(0);
      expect(agreement("not", "")).toBe(0);
    });
  });

  describe(matchSenses, () => {
    it("pairs the strongest agreement first and uses each side once", () => {
      const result = matchSenses(
        [
          { definition: "removes a thing", position: 0 },
          { definition: "removes a thing entirely", position: 1 },
        ],
        ["removes a thing entirely", "unrelated words"],
      );

      expect(result.matches).toStrictEqual([
        {
          dictionaryGloss: "removes a thing entirely",
          inducedDefinition: "removes a thing entirely",
          inducedPosition: 1,
          score: 1,
        },
      ]);
      expect(result.unmatchedInduced).toStrictEqual([
        { definition: "removes a thing", position: 0 },
      ]);
      expect(result.unmatchedDictionary).toStrictEqual(["unrelated words"]);
    });

    it("breaks equal scores toward the earlier induced sense and gloss", () => {
      const result = matchSenses(
        [
          { definition: "makes small", position: 0 },
          { definition: "makes small", position: 1 },
        ],
        ["makes small", "makes small"],
      );

      expect(
        result.matches.map(({ inducedPosition }) => inducedPosition),
      ).toStrictEqual([0, 1]);
    });

    it("leaves pairs under the threshold unmatched on both sides", () => {
      const result = matchSenses(
        [{ definition: "alpha beta gamma delta epsilon", position: 0 }],
        ["alpha zeta theta kappa lambda"],
      );

      expect(result.matches).toStrictEqual([]);
      expect(result.unmatchedInduced).toHaveLength(1);
      expect(result.unmatchedDictionary).toHaveLength(1);
    });
  });
});
