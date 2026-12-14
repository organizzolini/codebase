import { afterEach, describe, expect, it, vi } from "vitest";

import { Grammar } from "@codebase/affirmancy-db";

import {
  assignFacets,
  clashRewriteInputs,
  cleanAffirmationText,
  describeMissingAffirmations,
  describeValidationFailure,
  facetsOfGrammar,
  recursionLimitFor,
  retryDelayMilliseconds,
  sleep,
  sumTokenUsage,
  toIdentifiedGrammar,
  toKnownRepeats,
  toStoredAffirmations,
} from "./affirmation-graph.utilities";

import type { Facet } from "../prompt/prompt.types";
import type { AffirmationGraphState } from "./affirmation-graph-node.types";
import type { StoredAffirmation } from "./affirmation-graph.types";

/** Facets named `facet 0` to `facet n - 1`, each with its own imagery and lesson. */
function facetsNamed(count: number): Facet[] {
  return Array.from({ length: count }, (_, index) => ({
    imagery: `imagery ${index}`,
    lesson: `lesson ${index}`,
    name: `facet ${index}`,
  }));
}

/** A thread state with nothing in it except the given parts. */
function stateWith(
  overrides: Partial<AffirmationGraphState>,
): AffirmationGraphState {
  return {
    clashGroups: [],
    distinctnessRounds: 0,
    document: "",
    documentAnalysis: "",
    facets: [],
    grammarFacets: [],
    grammars: [],
    knownRepeats: [],
    modelCalls: [],
    outcomes: [],
    query: "",
    reviews: [],
    rewrittenCount: 0,
    sourceAnalysis: "",
    sources: "",
    storedAffirmations: [],
    subject: { name: "Head", typeName: "Color" },
    subjectId: "subject-1",
    subjectType: "color",
    threadId: "thread-1",
    tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    validationFailures: [],
    ...overrides,
  };
}

describe("affirmation graph utilities", () => {
  describe(assignFacets, () => {
    it("gives every line its own facet when there are as many facets as lines", () => {
      const grammarFacets = assignFacets(facetsNamed(48), 16, 3);
      const names = grammarFacets.flat().map(({ name }) => name);

      expect(grammarFacets).toHaveLength(16);
      expect(new Set(names).size).toBe(48);
    });

    it("repeats facets as far apart as possible", () => {
      const names = assignFacets(facetsNamed(12), 16, 3)
        .flat()
        .map(({ name }) => name);

      for (const name of new Set(names)) {
        const lines = names.flatMap((current, line) =>
          current === name ? [line] : [],
        );
        const [first = 0] = lines;

        expect(lines).toStrictEqual([
          first,
          first + 12,
          first + 24,
          first + 36,
        ]);
      }
    });

    it("still returns three facets per grammar when facets are fewer than lines", () => {
      const grammarFacets = assignFacets(facetsNamed(2), 1, 3);

      expect(
        grammarFacets.map((facets) => facets.map(({ name }) => name)),
      ).toStrictEqual([["facet 0", "facet 1", "facet 0"]]);
    });

    it('throws "There are no facets to assign" for an empty list', () => {
      expect(() => assignFacets([], 1, 3)).toThrow(
        "There are no facets to assign",
      );
    });
  });

  describe(cleanAffirmationText, () => {
    it("drops leading symbols and trailing punctuation but keeps ! and ?", () => {
      expect(cleanAffirmationText("✨ I begin anew.")).toBe("I begin anew");
      expect(cleanAffirmationText("- I welcome the day!")).toBe(
        "I welcome the day!",
      );
      expect(cleanAffirmationText("Do I trust the path?..")).toBe(
        "Do I trust the path?",
      );
    });

    it("returns an empty text for a text that is only symbols", () => {
      expect(cleanAffirmationText("✨✨")).toBe("");
      expect(cleanAffirmationText("   ")).toBe("");
    });

    it("keeps letters of every script, digits and inner punctuation", () => {
      expect(cleanAffirmationText("  אלף, I am 1 with the 'Fool'")).toBe(
        "אלף, I am 1 with the 'Fool",
      );
    });
  });

  describe(describeValidationFailure, () => {
    const grammar = {
      emoji: "⭐",
      examples: [],
      mood: { name: "Indicative", note: "States a fact" },
      name: "Present Indicative",
      note: "Asserts a present state",
    };

    it("names the grammar, the text and the reason", () => {
      expect(describeValidationFailure(grammar, "I am", "wrong tense")).toBe(
        "[⭐ Present Indicative] 'I am': wrong tense",
      );
    });

    it("says so when the validator gave no reason", () => {
      expect(describeValidationFailure(grammar, "I am", null)).toBe(
        "[⭐ Present Indicative] 'I am': no reason given",
      );
      expect(describeValidationFailure(grammar, "I am", undefined)).toBe(
        "[⭐ Present Indicative] 'I am': no reason given",
      );
    });
  });

  describe(describeMissingAffirmations, () => {
    const grammar = {
      emoji: "⭐",
      examples: [],
      mood: { name: "Indicative", note: "States a fact" },
      name: "Present Indicative",
      note: "Asserts a present state",
    };

    it("names the grammar that got nothing", () => {
      expect(describeMissingAffirmations(grammar, 0, 3)).toBe(
        "[⭐ Present Indicative] no affirmations were written",
      );
    });

    it("says how many of the wanted affirmations were written", () => {
      expect(describeMissingAffirmations(grammar, 1, 2)).toBe(
        "[⭐ Present Indicative] 1 of 2 wanted affirmations were written",
      );
    });
  });

  describe(sumTokenUsage, () => {
    it("adds token counts and starts from zero", () => {
      expect(sumTokenUsage([])).toStrictEqual({
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      });
      expect(
        sumTokenUsage([
          { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
          { inputTokens: 10, outputTokens: 20, totalTokens: 30 },
        ]),
      ).toStrictEqual({ inputTokens: 11, outputTokens: 22, totalTokens: 33 });
    });
  });

  describe(toKnownRepeats, () => {
    it("maps each group's ids to the final texts, in member order, skipping unknown ids", () => {
      const lines: StoredAffirmation[] = [
        { grammarId: "grammar-1", id: "a", rank: 1, text: "I am steady" },
        { grammarId: "grammar-2", id: "b", rank: 1, text: "I am whole" },
        { grammarId: "grammar-3", id: "c", rank: 1, text: "I begin anew" },
      ];

      expect(
        toKnownRepeats(
          [
            {
              keeperId: "c",
              memberIds: ["c", "missing", "a"],
              reason: "the same text",
            },
          ],
          lines,
        ),
      ).toStrictEqual([{ texts: ["I begin anew", "I am steady"] }]);
    });

    it("returns no repeats for no groups", () => {
      expect(toKnownRepeats([], [])).toStrictEqual([]);
    });
  });

  describe(recursionLimitFor, () => {
    it("allows the research, analyses, facet writing and the one fan-out, with headroom", () => {
      expect(recursionLimitFor()).toBe(22);
    });
  });

  describe(retryDelayMilliseconds, () => {
    it("doubles from one second to a ten second ceiling, as tenacity does", () => {
      expect(
        [1, 2, 3, 4, 5].map((attempt) => retryDelayMilliseconds(attempt)),
      ).toStrictEqual([1000, 2000, 4000, 8000, 10_000]);
      expect(retryDelayMilliseconds(9)).toBe(10_000);
    });
  });

  describe(sleep, () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("resolves after the delay", async () => {
      expect.hasAssertions();

      vi.useFakeTimers();

      let finished = false;
      const waiting = sleep(1000).then(() => {
        finished = true;
      });

      await vi.advanceTimersByTimeAsync(999);

      expect(finished).toBe(false);

      await vi.advanceTimersByTimeAsync(1);
      await waiting;

      expect(finished).toBe(true);
    });
  });

  describe(toIdentifiedGrammar, () => {
    it("keeps the row and adds its examples in order", () => {
      const row = Object.assign(new Grammar(), {
        emoji: "⭐",
        id: "grammar-1",
        mood: { name: "Indicative", note: "States a fact" },
        name: "Present Indicative",
        note: "Asserts a present state",
        tense: null,
      });

      expect(
        toIdentifiedGrammar(row, ["I am {adjective}", "I {verb}"]),
      ).toStrictEqual({
        aspect: undefined,
        deixis: undefined,
        emoji: "⭐",
        examples: ["I am {adjective}", "I {verb}"],
        form: undefined,
        id: "grammar-1",
        mood: { name: "Indicative", note: "States a fact" },
        name: "Present Indicative",
        note: "Asserts a present state",
        number: undefined,
        person: undefined,
        polarity: undefined,
        tense: null,
        voice: undefined,
      });
    });

    it("keeps only the name and rule of an axis value, so the saved state holds no row", () => {
      const row = Object.assign(new Grammar(), {
        emoji: "⭐",
        id: "grammar-1",
        mood: {
          createdAt: new Date(0),
          id: "mood-1",
          name: "Indicative",
          note: "States a fact",
        },
        name: "Present Indicative",
        note: "Asserts a present state",
      });

      expect(toIdentifiedGrammar(row, []).mood).toStrictEqual({
        name: "Indicative",
        note: "States a fact",
      });
    });
  });

  describe(clashRewriteInputs, () => {
    it("gives every rewrite of a round a different least-used facet", () => {
      const state = stateWith({
        clashGroups: [
          { keeperId: "a", memberIds: ["a", "b", "c"], reason: "same" },
        ],
        facets: [
          { imagery: "i0", lesson: "l0", name: "Ember" },
          { imagery: "i1", lesson: "l1", name: "Tide" },
          { imagery: "i2", lesson: "l2", name: "Stone" },
        ],
        grammars: [
          { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
        ],
        storedAffirmations: [
          {
            facetName: "Ember",
            grammarId: "one",
            id: "a",
            rank: 1,
            text: "I glow",
          },
          {
            facetName: "Ember",
            grammarId: "one",
            id: "b",
            rank: 2,
            text: "I glow on",
          },
          {
            facetName: "Tide",
            grammarId: "one",
            id: "c",
            rank: 3,
            text: "I glow still",
          },
        ],
      });

      expect(
        clashRewriteInputs(state).map(
          ({ assignedFacetName }) => assignedFacetName,
        ),
      ).toStrictEqual(["Stone", "Tide"]);
    });

    it("fails for a clash group that names a line with no stored affirmation", () => {
      const state = stateWith({
        clashGroups: [
          { keeperId: "a", memberIds: ["a", "gone"], reason: "same" },
        ],
        grammars: [
          { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
        ],
        storedAffirmations: [
          { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
        ],
      });

      expect(() => clashRewriteInputs(state)).toThrow(
        "There is no stored affirmation with the id gone",
      );
    });
  });

  describe(facetsOfGrammar, () => {
    it("fails for a position that has no facets", () => {
      const state = stateWith({ grammarFacets: [] });

      expect(() => facetsOfGrammar(state, 2)).toThrow(
        "There are no facets at position 2",
      );
    });
  });

  describe(toStoredAffirmations, () => {
    it("fails when the store returned more ids than there are texts", () => {
      expect(() =>
        toStoredAffirmations({
          facetNames: [],
          grammarId: "one",
          ids: ["a", "b"],
          texts: ["only one"],
        }),
      ).toThrow("There is no text for the stored affirmation b");
    });
  });
});
