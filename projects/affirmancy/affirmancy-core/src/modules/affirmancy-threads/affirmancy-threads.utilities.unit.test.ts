import { describe, expect, it } from "vitest";

import { describeGrammar } from "../prompt/prompt.utilities";

import {
  combinationsOf,
  documentsOf,
  parseThread,
  threadViewExtrasOf,
  tokenUsageOf,
  toThreadRow,
} from "./affirmancy-threads.utilities";

import type { ThreadState } from "./affirmancy-threads.types";
import type { ThreadDetails, ThreadSummary } from "@codebase/inference";

const METADATA = {
  application: "affirmancy",
  categorySlug: "body-region",
  kind: "affirmations",
  subjectId: "subject-1",
  subjectSlug: "head",
};

function threadOf(overrides: Partial<ThreadSummary> = {}): ThreadSummary {
  return {
    metadata: METADATA,
    startedAt: new Date("2026-12-02T10:00:00Z"),
    status: "completed",
    stepCount: 4,
    threadId: "thread-1",
    values: {},
    ...overrides,
  };
}

const COMBINATION = {
  emoji: "⭐",
  examples: [],
  id: "combination-1",
  mood: { name: "Indicative", note: "States a fact" },
  note: "Asserts a present state",
};

const GRAMMAR_NAME = describeGrammar(COMBINATION).name;

describe("run history utilities", () => {
  describe(parseThread, () => {
    it("reads an affirmancy thread's metadata and state", () => {
      expect(
        parseThread(threadOf({ values: { document: "text" } })),
      ).toStrictEqual({
        metadata: METADATA,
        state: { document: "text" },
      });
    });

    it("ignores another application's thread", () => {
      expect(
        parseThread(threadOf({ metadata: { application: "lexico" } })),
      ).toBeUndefined();
    });
  });

  describe(toThreadRow, () => {
    it("summarizes the thread with its token total", () => {
      expect(
        toThreadRow(
          threadOf({
            values: {
              tokenUsage: { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
            },
          }),
        ),
      ).toStrictEqual({
        categorySlug: "body-region",
        kind: "affirmations",
        startedAt: new Date("2026-12-02T10:00:00Z"),
        status: "completed",
        stepCount: 4,
        subjectSlug: "head",
        threadId: "thread-1",
        totalTokens: 3,
      });
    });

    it("counts no tokens before the first call, and skips another application's thread", () => {
      expect(toThreadRow(threadOf())?.totalTokens).toBe(0);
      expect(toThreadRow(threadOf({ metadata: {} }))).toBeUndefined();
    });
  });

  describe(tokenUsageOf, () => {
    it("is zero before the first call", () => {
      expect(tokenUsageOf({})).toStrictEqual({
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      });
    });
  });

  describe(documentsOf, () => {
    const state: ThreadState = {
      document: "the document",
      documentAnalysis: "the analysis",
      sourceAnalysis: "the brief",
    };

    it("titles an affirmation thread's three texts", () => {
      expect(documentsOf("affirmations", state)).toStrictEqual([
        { text: "the brief", title: "Source analysis" },
        { text: "the document", title: "Reference document" },
        { text: "the analysis", title: "Document analysis" },
      ]);
    });

    it("titles the document of the other kinds, and skips what is not written yet", () => {
      expect(documentsOf("semantic", state)).toStrictEqual([
        { text: "the document", title: "Semantic document" },
      ]);
      expect(documentsOf("reference", state)).toStrictEqual([
        { text: "the document", title: "Reference document" },
      ]);
      expect(documentsOf("reference", {})).toStrictEqual([]);
    });
  });

  describe(combinationsOf, () => {
    const review = {
      attempt: 1,
      combinationId: "combination-1",
      grammar: { reason: null, valid: true },
      passed: true,
      subject: { reason: null, valid: true },
      text: "I am steady",
    };

    it("pairs each started combination with its outcome and reviews, in order", () => {
      const outcome = {
        attempts: 1,
        combinationId: "combination-1",
        exhausted: false,
        keptCount: 1,
        rejectedCount: 0,
      };

      expect(
        combinationsOf({
          combinations: [
            COMBINATION,
            { ...COMBINATION, id: "combination-2" },
            { ...COMBINATION, id: "combination-3" },
          ],
          outcomes: [outcome],
          reviews: [review, { ...review, combinationId: "combination-3" }],
        }),
      ).toStrictEqual([
        {
          combinationId: "combination-1",
          name: GRAMMAR_NAME,
          outcome,
          reviews: [review],
        },
        {
          combinationId: "combination-3",
          name: GRAMMAR_NAME,
          reviews: [{ ...review, combinationId: "combination-3" }],
        },
      ]);
    });

    it("is empty before any combination was started", () => {
      expect(combinationsOf({})).toStrictEqual([]);
      expect(combinationsOf({ combinations: [COMBINATION] })).toStrictEqual([]);
    });
  });

  describe(threadViewExtrasOf, () => {
    const call = {
      answer: "a",
      messages: [{ content: "c", role: "user" }],
      stage: "write",
      tier: "main",
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    };
    const thread: ThreadDetails = {
      ...threadOf(),
      steps: [{ messages: [call], step: 2 }],
    };

    it("keeps what the thread has: the message, the sources and the steps' calls", () => {
      expect(
        threadViewExtrasOf(
          { ...thread, errorMessage: "boom" },
          { sources: "the sources" },
        ),
      ).toStrictEqual({
        errorMessage: "boom",
        sources: "the sources",
        steps: [{ modelCalls: [call], step: 2 }],
      });
    });

    it("leaves out what the thread does not have", () => {
      expect(threadViewExtrasOf({ ...threadOf() }, {})).toStrictEqual({});
    });
  });
});
