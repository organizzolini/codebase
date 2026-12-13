import { afterEach, describe, expect, it, vi } from "vitest";

import { Grammar } from "@codebase/affirmancy-db";

import {
  cleanAffirmationText,
  currentGrammar,
  describeMissingAffirmations,
  describeValidationFailure,
  recursionLimitFor,
  retryDelayMilliseconds,
  sleep,
  summarizeReviews,
  sumTokenUsage,
  toCandidateReview,
  toIdentifiedGrammar,
} from "./affirmation-graph.utilities";

import type { AffirmationGraphState } from "./affirmation-graph-node.types";
import type { CandidateReview, Verdict } from "./affirmation-graph.types";

describe("affirmation graph utilities", () => {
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

  describe(toCandidateReview, () => {
    const grammar = {
      emoji: "⭐",
      examples: [],
      id: "grammar-1",
      name: "Present",
      note: "now",
    };
    const verdictOf = (
      valid: boolean,
      reason: null | string | undefined,
    ): Verdict => ({
      call: {
        answer: "a",
        messages: [],
        stage: valid ? "validate_grammar" : "validate_subject",
        tier: "validator",
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
      },
      reason,
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
      valid,
    });

    it("passes a text both validators accepted, and keeps both calls", () => {
      const result = toCandidateReview({
        attempt: 2,
        grammar,
        grammarVerdict: verdictOf(true, null),
        subjectVerdict: verdictOf(true, undefined),
        text: "I am",
      });

      expect(result.failures).toStrictEqual([]);
      expect(result.calls).toHaveLength(2);
      expect(result.usages).toHaveLength(2);
      expect(result.review).toStrictEqual({
        attempt: 2,
        grammar: { reason: null, valid: true },
        grammarId: "grammar-1",
        passed: true,
        subject: { reason: null, valid: true },
        text: "I am",
      });
    });

    it("rejects a text either validator refused, naming each refusal", () => {
      const result = toCandidateReview({
        attempt: 1,
        grammar,
        grammarVerdict: verdictOf(false, "wrong tense"),
        subjectVerdict: verdictOf(true, null),
        text: "I am",
      });

      expect(result.review.passed).toBe(false);
      expect(result.review.grammar).toStrictEqual({
        reason: "wrong tense",
        valid: false,
      });
      expect(result.failures).toStrictEqual([
        "[⭐ Present] 'I am': wrong tense",
      ]);
    });
  });

  describe(summarizeReviews, () => {
    const grammar = {
      emoji: "⭐",
      examples: [],
      id: "grammar-1",
      name: "Present",
      note: "now",
    };
    const usage = { inputTokens: 1, outputTokens: 2, totalTokens: 3 };
    const reviewOf = (text: string, passed: boolean): CandidateReview => ({
      calls: [],
      failures: passed ? [] : [`rejected ${text}`],
      review: {
        attempt: 1,
        grammar: { reason: null, valid: passed },
        grammarId: "grammar-1",
        passed,
        subject: { reason: null, valid: true },
        text,
      },
      usages: [usage, usage],
    });
    const state: AffirmationGraphState = {
      attempt: 1,
      attemptPassed: false,
      candidates: ["a", "b", "c"],
      document: "",
      documentAnalysis: "",
      grammarIndex: 0,
      grammars: [],
      keptTexts: [],
      modelCalls: [],
      outcomes: [],
      query: "",
      rejectedCount: 1,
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

    it("keeps the passing texts and counts the rejected, the cost and the failures", () => {
      const update = summarizeReviews(state, grammar, [
        reviewOf("a", true),
        reviewOf("b", false),
        reviewOf("c", true),
      ]);

      expect(update.keptTexts).toStrictEqual(["a", "c"]);
      expect(update.attemptPassed).toBe(false);
      expect(update.rejectedCount).toBe(2);
      expect(update.tokenUsage).toStrictEqual({
        inputTokens: 6,
        outputTokens: 12,
        totalTokens: 18,
      });
      expect(update.validationFailures).toStrictEqual(["rejected b"]);
      expect(update.reviews).toHaveLength(3);
    });

    it("completes the grammar once three are kept, counting earlier kept texts", () => {
      const update = summarizeReviews(
        { ...state, candidates: ["c"], keptTexts: ["a", "b"] },
        grammar,
        [reviewOf("c", true)],
      );

      expect(update.keptTexts).toStrictEqual(["a", "b", "c"]);
      expect(update.attemptPassed).toBe(true);
    });

    it("adds a failure when the attempt wrote fewer texts than were wanted", () => {
      const update = summarizeReviews(
        { ...state, candidates: ["a"] },
        grammar,
        [reviewOf("a", true)],
      );

      expect(update.validationFailures).toStrictEqual([
        "[⭐ Present] 1 of 3 wanted affirmations were written",
      ]);
    });
  });
});
