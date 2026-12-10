import { describe, expect, it } from "vitest";

import { JUDGE_INSTRUCTIONS } from "./block-meaning.constants";
import {
  applyJudgments,
  chunk,
  describeParts,
  groupDescriptions,
  interpretJudgments,
  judgedInput,
  judgmentPrompt,
} from "./block-meaning.utilities";

import type { NeighboredCandidate, PartRow } from "./block-meaning.types";

/** A candidate with two similar senses. */
const UNFAIR: NeighboredCandidate = {
  candidateId: "a",
  description: "un- (not) + fair (just)",
  form: "unfair",
  neighbors: [
    {
      gloss: "not just",
      lemma: "unjust",
      partOfSpeech: "adj",
      senseId: "s1",
    },
    { gloss: "biased", lemma: "partial", partOfSpeech: "adj", senseId: "s2" },
  ],
};

/** A candidate with one similar sense. */
const WRAPER: NeighboredCandidate = {
  candidateId: "b",
  description: "wrap- + -er",
  form: "wraper",
  neighbors: [
    {
      gloss: "a cover",
      lemma: "wrapper",
      partOfSpeech: "noun",
      senseId: "s3",
    },
  ],
};

describe("block meaning utilities", () => {
  describe(describeParts, () => {
    it("writes affixes with their hyphens and joins a root's glosses and an affix's definition", () => {
      expect.hasAssertions();

      const part = (overrides: Partial<PartRow>): PartRow => ({
        candidateId: "a",
        definition: null,
        form: "x",
        glosses: [],
        kind: "root",
        ...overrides,
      });

      expect(
        describeParts([
          part({ definition: "not", form: "un", kind: "prefix" }),
          part({ form: "fair", glosses: ["just", "light-skinned"] }),
          part({ definition: "one who", form: "er", kind: "suffix" }),
        ]),
      ).toBe("un- (not) + fair (just; light-skinned) + -er (one who)");
    });

    it("leaves a part with no definition and no gloss as its label", () => {
      expect.hasAssertions();

      const bare = (kind: PartRow["kind"], form: string): PartRow => ({
        candidateId: "a",
        definition: null,
        form,
        glosses: [],
        kind,
      });

      expect(
        describeParts([
          bare("circumfix", "en"),
          bare("infix", "ma"),
          bare("interfix", "o"),
          bare("root", "zz"),
        ]),
      ).toBe("en-… + -ma- + -o- + zz");
    });
  });

  describe(groupDescriptions, () => {
    it("describes each candidate from its own parts, in the order given", () => {
      expect.hasAssertions();

      const rows: PartRow[] = [
        {
          candidateId: "b",
          definition: null,
          form: "kind",
          glosses: [],
          kind: "root",
        },
        {
          candidateId: "a",
          definition: null,
          form: "fair",
          glosses: [],
          kind: "root",
        },
      ];

      expect(
        groupDescriptions(
          [
            { form: "unfair", id: "a" },
            { form: "unkind", id: "b" },
          ],
          rows,
        ),
      ).toStrictEqual([
        { candidateId: "a", description: "fair", form: "unfair" },
        { candidateId: "b", description: "kind", form: "unkind" },
      ]);
    });
  });

  describe(chunk, () => {
    it("splits into slices of at most the size, in order, and nothing into none", () => {
      expect.hasAssertions();
      expect(chunk([1, 2, 3, 4, 5], 2)).toStrictEqual([[1, 2], [3, 4], [5]]);
      expect(chunk([], 3)).toStrictEqual([]);
    });
  });

  describe(judgedInput, () => {
    it("shows the form, the meaning and the numbered similar senses", () => {
      expect.hasAssertions();
      expect(judgedInput(UNFAIR)).toBe(
        [
          "unfair",
          "Meaning: un- (not) + fair (just)",
          "Similar senses:",
          "1. unjust (adj): not just",
          "2. partial (adj): biased",
        ].join("\n"),
      );
    });
  });

  describe(judgmentPrompt, () => {
    it("puts the instructions first and numbers the candidates from one", () => {
      expect.hasAssertions();
      expect(judgmentPrompt(["first", "second"])).toBe(
        `${JUDGE_INSTRUCTIONS}\n\nCandidate 1: first\n\nCandidate 2: second`,
      );
    });
  });

  describe(interpretJudgments, () => {
    it("reads each candidate's named senses in listed order, by position", () => {
      expect.hasAssertions();
      expect(
        interpretJudgments(
          {
            judgments: [
              { candidate: 2, carriedBy: [] },
              { candidate: 1, carriedBy: [2, 1, 2] },
            ],
          },
          [UNFAIR.neighbors, WRAPER.neighbors],
        ),
      ).toStrictEqual([["s1", "s2"], []]);
    });

    it("leaves a candidate undecided when the reply omits it, names no listed sense, or names an unknown candidate", () => {
      expect.hasAssertions();
      expect(
        interpretJudgments(
          {
            judgments: [
              { candidate: 2, carriedBy: [2] },
              { candidate: 9, carriedBy: [] },
            ],
          },
          [UNFAIR.neighbors, WRAPER.neighbors, WRAPER.neighbors],
        ),
      ).toStrictEqual([undefined, undefined, undefined]);
    });

    it("keeps the first valid answer when a candidate is answered twice", () => {
      expect.hasAssertions();
      expect(
        interpretJudgments(
          {
            judgments: [
              { candidate: 1, carriedBy: [5] },
              { candidate: 1, carriedBy: [2] },
              { candidate: 1, carriedBy: [] },
            ],
          },
          [UNFAIR.neighbors],
        ),
      ).toStrictEqual([["s2"]]);
    });
  });

  describe(applyJudgments, () => {
    it("fails a candidate whose senses are named, passes one named none, and counts an omitted one unjudged", () => {
      expect.hasAssertions();

      const group = [UNFAIR, WRAPER, { ...WRAPER, candidateId: "c" }];
      const applied = applyJudgments(group, {
        judgments: [
          { candidate: 1, carriedBy: [2] },
          { candidate: 2, carriedBy: [] },
        ],
      });

      expect(applied).toStrictEqual({
        blocked: [{ candidateId: "a", form: "unfair", senseIds: ["s2"] }],
        judgments: [
          { candidateId: "a", input: judgedInput(UNFAIR), verdict: "failed" },
          { candidateId: "b", input: judgedInput(WRAPER), verdict: "passed" },
        ],
        unjudged: 1,
      });
    });
  });
});
