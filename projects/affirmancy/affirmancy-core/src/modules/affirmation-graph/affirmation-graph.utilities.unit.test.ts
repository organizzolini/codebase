import { afterEach, describe, expect, it, vi } from "vitest";

import { Grammar } from "@codebase/affirmancy-db";

import {
  assignFacets,
  cleanAffirmationText,
  currentGrammar,
  describeMissingAffirmations,
  describeValidationFailure,
  recursionLimitFor,
  retryDelayMilliseconds,
  sleep,
  sumTokenUsage,
  toIdentifiedGrammar,
} from "./affirmation-graph.utilities";

import type { Facet } from "../prompt/prompt.types";
import type { AffirmationGraphState } from "./affirmation-graph-node.types";

/** Facets named `facet 0` to `facet n - 1`, each with its own imagery and lesson. */
function facetsNamed(count: number): Facet[] {
  return Array.from({ length: count }, (_, index) => ({
    imagery: `imagery ${index}`,
    lesson: `lesson ${index}`,
    name: `facet ${index}`,
  }));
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

  describe(currentGrammar, () => {
    const state: AffirmationGraphState = {
      attempt: 0,
      attemptPassed: false,
      candidates: [],
      document: "",
      documentAnalysis: "",
      facets: [],
      grammarFacets: [],
      grammarIndex: 1,
      grammars: [
        { emoji: "1", examples: [], id: "one", name: "One", note: "first" },
        { emoji: "2", examples: [], id: "two", name: "Two", note: "second" },
      ],
      keptTexts: [],
      modelCalls: [],
      outcomes: [],
      query: "",
      rejectedCount: 0,
      reviews: [],
      sourceAnalysis: "",
      sources: "",
      subject: { name: "Head", typeName: "Color" },
      subjectId: "subject-1",
      subjectType: "color",
      threadId: "thread-1",
      tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      validationFailures: [],
    };

    it("is the grammar at the state's index", () => {
      expect(currentGrammar(state).id).toBe("two");
    });

    it("refuses an index the state does not hold", () => {
      expect(() => currentGrammar({ ...state, grammarIndex: 2 })).toThrow(
        "There is no grammar at position 2",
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

  describe(recursionLimitFor, () => {
    it("allows every step of every attempt of every grammar", () => {
      expect(recursionLimitFor(0)).toBe(10);
      expect(recursionLimitFor(16)).toBe(10 + 16 * 13);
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
});
