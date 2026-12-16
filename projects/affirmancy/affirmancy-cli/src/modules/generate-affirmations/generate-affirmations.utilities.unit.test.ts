import { describe, expect, it } from "vitest";

import {
  describeFailedSubject,
  describeResultCounts,
  summarizeResult,
} from "./generate-affirmations.utilities";

import type { SelectedSubject } from "../input/input.types";
import type { AffirmationGraphRun } from "@codebase/affirmancy-core";

describe("generate-affirmations utilities", () => {
  describe(describeFailedSubject, () => {
    it("names the subject as type and slug", () => {
      const subject = {
        name: "Queen of Cups",
        slug: "queen-of-cups",
        subjectType: "tarot-card",
      } as unknown as SelectedSubject;

      expect(describeFailedSubject(subject, new Error("boom"))).toStrictEqual({
        subject: "tarot-card/queen-of-cups",
      });
    });
  });

  describe(describeResultCounts, () => {
    const none = {
      exhaustedGrammars: 0,
      keptAffirmations: 3,
      knownRepeatCount: 0,
      rewrittenCount: 0,
    };

    it("says one known repeat in the singular and several in the plural", () => {
      expect(describeResultCounts({ ...none, knownRepeatCount: 1 })).toBe(
        ", 1 known repeat",
      );
      expect(describeResultCounts({ ...none, knownRepeatCount: 2 })).toBe(
        ", 2 known repeats",
      );
    });
  });

  describe(summarizeResult, () => {
    it("counts rewritten affirmations and known repeats", () => {
      const result = {
        distinctness: {
          knownRepeats: [
            { texts: ["I am steady", "I am steady"] },
            { texts: ["I begin anew", "I begin anew", "I begin anew"] },
          ],
          rewrittenCount: 3,
          rounds: 4,
        },
        outcomes: [
          {
            attempts: 1,
            exhausted: false,
            grammarId: "grammar-1",
            keptCount: 3,
            rejectedCount: 0,
          },
        ],
        threadId: "thread-1",
        tokenUsage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
        validationFailures: [],
      } satisfies AffirmationGraphRun;

      expect(summarizeResult(result)).toStrictEqual({
        exhaustedGrammars: 0,
        keptAffirmations: 3,
        knownRepeatCount: 2,
        rewrittenCount: 3,
      });
    });
  });
});
