import { readFileSync } from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../../../../../resumable-lines/resumable-lines.service";
import { PronunciationBackfillService } from "../../pronunciation-backfill.service";
import {
  emptyCounts,
  parseTranscription,
  tally,
  toRows,
} from "../learn-phonotactics/learn-phonotactics.utilities";

import { FLOOR_PROBABILITY } from "./score-wordlikeness.constants";
import {
  buildWordlikenessModel,
  scoreSyllables,
  scoreTranscription,
} from "./score-wordlikeness.utilities";

import type { WordlikenessModel } from "./score-wordlikeness.types";

/** The genuine CMU dictionary fixture, 43 entries. */
const DICTIONARY = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/pronunciation-dictionary.dict",
);

/** The model learned from every parseable fixture entry, by the learner's own functions. */
async function fixtureModel(): Promise<WordlikenessModel> {
  const { instance } = await buildTestingModule(PronunciationBackfillService, {
    mocks: [ResumableLinesService],
  });
  const counts = emptyCounts();

  for (const line of readFileSync(DICTIONARY, "utf8").split("\n")) {
    const parsed = instance.parseDictionaryLine(line);
    const syllables =
      parsed.kind === "entry"
        ? parseTranscription(parsed.entry.ipa)
        : undefined;

    if (syllables !== undefined) {
      tally(counts, syllables, 1);
    }
  }

  const { biphones, segments } = toRows(counts);

  return buildWordlikenessModel(segments, biphones);
}

describe("wordlikeness scoring", () => {
  describe(scoreTranscription, () => {
    let model: WordlikenessModel;

    beforeAll(async () => {
      model = await fixtureModel();
    });

    // cat is in the corpus; in lat every segment is seen at its position but l
    // is never followed by æ; in kit k never precedes ɪ and ɪ never precedes t;
    // in ŋæŋ no syllable opens with ŋ and æ never precedes ŋ.
    const TIERS = ["/ˈkæt/", "/ˈlæt/", "/ˈkɪt/", "/ˈŋæŋ/"];

    it("ranks sequences strictly by how much of them the corpus shows", () => {
      expect.hasAssertions();

      const scores = TIERS.map(
        (transcription) => scoreTranscription(model, transcription).score,
      );

      expect(new Set(scores).size).toBe(TIERS.length);
      expect(scores).toStrictEqual(scores.toSorted((x, y) => y - x));
    });

    it("counts a cluster the corpus shows, stɹ in extract, as seen", () => {
      expect.hasAssertions();

      const { score, unseen } = scoreTranscription(model, "/ˈstɹæt/");

      expect(unseen).toBe(0);
      expect(score).toBeGreaterThan(scoreTranscription(model, "/ˈlæt/").score);
    });

    it("scores an attested word between zero and one on a log scale", () => {
      expect.hasAssertions();

      const { logProbability, score, unseen } = scoreTranscription(
        model,
        "/ˈkæt/",
      );

      expect(unseen).toBe(0);
      expect(logProbability).toBeLessThan(0);
      expect(score).toBeCloseTo(Math.exp(logProbability), 12);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThan(1);
    });

    it("lowers the score of an attested word as improbable segments are added", () => {
      expect.hasAssertions();

      const base = scoreTranscription(model, "/ˈkæt/").score;
      const coda = scoreTranscription(model, "/ˈkætŋ/").score;
      const onset = scoreTranscription(model, "/ˈŋkæt/").score;
      const both = scoreTranscription(model, "/ˈŋkætŋ/").score;

      expect(coda).toBeLessThan(base);
      expect(onset).toBeLessThan(base);
      expect(both).toBeLessThan(coda);
      expect(both).toBeLessThan(onset);
    });

    it("does not let length alone move the score", () => {
      expect.hasAssertions();

      const one = scoreTranscription(model, "/ˈkæt/").logProbability;
      const two = scoreTranscription(model, "/ˈkæt.kæt/").logProbability;

      expect(two).toBeCloseTo(one, 12);
    });

    it("gives a segment the corpus never shows a low, non-zero score", () => {
      expect.hasAssertions();

      const seen = scoreTranscription(model, "/ˈkæt/");
      const unseen = scoreTranscription(model, "/ˈŋæŋ/");

      expect(unseen.unseen).toBeGreaterThan(0);
      expect(unseen.score).toBeGreaterThan(0);
      expect(unseen.score).toBeLessThan(seen.score / 1000);
    });

    it("orders sequences that are all seen by their learned probability", () => {
      expect.hasAssertions();

      // k opens more of the fixture's syllables than b does.
      const frequent = scoreTranscription(model, "/ˈkæt/");
      const rarer = scoreTranscription(model, "/ˈbæt/");

      expect(frequent.unseen).toBe(0);
      expect(rarer.unseen).toBe(0);
      expect(frequent.score).toBeGreaterThan(rarer.score);
    });

    it("is deterministic", () => {
      expect.hasAssertions();

      expect(scoreTranscription(model, "/ˈstɹæt/")).toStrictEqual(
        scoreTranscription(model, "/ˈstɹæt/"),
      );
    });

    it("rejects an empty transcription or one without slashes", () => {
      expect.hasAssertions();

      const attempts = ["", "//", "kæt"].map(
        (bad) => () => scoreTranscription(model, bad),
      );

      for (const attempt of attempts) {
        expect(attempt).toThrow(ZodError);
      }
    });

    it("rejects a transcription with no clean syllable structure", () => {
      expect.hasAssertions();

      expect(() => scoreTranscription(model, "/kæt kæt/")).toThrow(RangeError);
      expect(() => scoreTranscription(model, "/ˈkt/")).toThrow(RangeError);
    });
  });

  describe(scoreSyllables, () => {
    // One position and pair of each kind, with a nucleus stored decomposed.
    const decomposed = "ã";
    const composed = "ã";
    const handBuilt = buildWordlikenessModel(
      [
        { probability: 0.5, segment: "k", slot: "onset", slotIndex: 0 },
        {
          probability: 0.25,
          segment: decomposed,
          slot: "nucleus",
          slotIndex: 0,
        },
      ],
      [
        { following: "k", preceding: "^", probability: 0.5 },
        { following: decomposed, preceding: "k", probability: 0.25 },
        { following: "$", preceding: decomposed, probability: 1 },
      ],
    );

    it("averages the log probability of segments and of pairs", () => {
      expect.hasAssertions();

      const { logProbability, unseen } = scoreSyllables(handBuilt, [
        { coda: [], nucleus: [decomposed], onset: ["k"] },
      ]);
      const segments = (Math.log(0.5) + Math.log(0.25)) / 2;
      const pairs = (Math.log(0.5) + Math.log(0.25) + Math.log(1)) / 3;

      expect(unseen).toBe(0);
      expect(logProbability).toBeCloseTo((segments + pairs) / 2, 12);
    });

    it("normalises candidate segments to NFD before lookup", () => {
      expect.hasAssertions();

      const composedScore = scoreSyllables(handBuilt, [
        { coda: [], nucleus: [composed], onset: ["k"] },
      ]);

      expect(composedScore.unseen).toBe(0);
      expect(scoreTranscription(handBuilt, `/ˈk${composed}/`)).toStrictEqual(
        composedScore,
      );
      expect(scoreTranscription(handBuilt, `/ˈk${decomposed}/`)).toStrictEqual(
        composedScore,
      );
    });

    it("rejects no syllables", () => {
      expect.hasAssertions();

      expect(() => scoreSyllables(handBuilt, [])).toThrow(RangeError);
    });
  });

  describe("the floor", () => {
    /** Rows for one onset k and one nucleus a, each seen with `probability`. */
    function modelWith(probability: number, floor?: number): WordlikenessModel {
      return buildWordlikenessModel(
        [
          { probability, segment: "k", slot: "onset", slotIndex: 0 },
          { probability, segment: "a", slot: "nucleus", slotIndex: 0 },
        ],
        [
          { following: "k", preceding: "^", probability },
          { following: "a", preceding: "k", probability },
          { following: "$", preceding: "a", probability },
        ],
        floor === undefined ? {} : { floor },
      );
    }

    it("keeps the configured floor while it is below half the rarest seen probability", () => {
      expect.hasAssertions();

      expect(modelWith(0.25).floor).toBe(FLOOR_PROBABILITY);
      expect(modelWith(0.25, 1e-3).floor).toBe(1e-3);
    });

    it("drops below half the rarest seen probability on a large corpus", () => {
      expect.hasAssertions();

      expect(modelWith(1.5e-6).floor).toBe(7.5e-7);
      expect(modelWith(1e-4, 1e-3).floor).toBe(5e-5);
    });

    it("never lets an unseen event outscore a seen one", () => {
      expect.hasAssertions();

      const rare = modelWith(1e-7);
      const seen = scoreTranscription(rare, "/ˈka/");
      const unseen = scoreTranscription(rare, "/ˈaa/");

      expect(seen.unseen).toBe(0);
      expect(unseen.unseen).toBeGreaterThan(0);
      expect(unseen.score).toBeGreaterThan(0);
      expect(unseen.score).toBeLessThan(seen.score);
    });

    it("lets a raised floor lift an unseen score", () => {
      expect.hasAssertions();

      expect(
        scoreTranscription(modelWith(0.25, 1e-3), "/ˈaa/").score,
      ).toBeGreaterThan(scoreTranscription(modelWith(0.25), "/ˈaa/").score);
    });

    it("rejects a floor outside zero and one", () => {
      expect.hasAssertions();

      expect(() => modelWith(0.25, 0)).toThrow(ZodError);
      expect(() => modelWith(0.25, 1)).toThrow(ZodError);
    });
  });

  describe("seen-only ordering", () => {
    /** One onset position where k holds `kShare` and p the rest, both always followed by a. */
    function split(kShare: number): WordlikenessModel {
      return buildWordlikenessModel(
        [
          { probability: kShare, segment: "k", slot: "onset", slotIndex: 0 },
          {
            probability: 1 - kShare,
            segment: "p",
            slot: "onset",
            slotIndex: 0,
          },
          { probability: 1, segment: "a", slot: "nucleus", slotIndex: 0 },
        ],
        [
          { following: "k", preceding: "^", probability: kShare },
          { following: "p", preceding: "^", probability: 1 - kShare },
          { following: "a", preceding: "k", probability: 1 },
          { following: "a", preceding: "p", probability: 1 },
          { following: "$", preceding: "a", probability: 1 },
        ],
      );
    }

    it("ranks the more probable onset higher, and reverses when the counts swap", () => {
      expect.hasAssertions();

      const frequentK = split(0.75);
      const frequentP = split(0.25);

      expect(scoreTranscription(frequentK, "/ˈka/").unseen).toBe(0);
      expect(scoreTranscription(frequentK, "/ˈpa/").unseen).toBe(0);
      expect(scoreTranscription(frequentK, "/ˈka/").score).toBeGreaterThan(
        scoreTranscription(frequentK, "/ˈpa/").score,
      );
      expect(scoreTranscription(frequentP, "/ˈpa/").score).toBeGreaterThan(
        scoreTranscription(frequentP, "/ˈka/").score,
      );
    });
  });
});
