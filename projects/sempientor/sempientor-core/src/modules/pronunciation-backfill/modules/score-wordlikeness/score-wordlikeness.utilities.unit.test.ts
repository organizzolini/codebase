import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { parseDictionaryLine } from "../../pronunciation-backfill.utilities";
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
  "../../../../../testing/fixtures/pronunciation-dictionary.dict",
);

/** The model learned from every parseable fixture entry, by the learner's own functions. */
function fixtureModel(): WordlikenessModel {
  const counts = emptyCounts();

  for (const line of readFileSync(DICTIONARY, "utf8").split("\n")) {
    const parsed = parseDictionaryLine(line);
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
    const model = fixtureModel();

    // cat is in the corpus; in lat every segment is seen at its position but l
    // is never followed by æ; in kit k never precedes ɪ and ɪ never precedes t;
    // in ŋæŋ no syllable opens with ŋ and æ never precedes ŋ.
    const TIERS = ["/ˈkæt/", "/ˈlæt/", "/ˈkɪt/", "/ˈŋæŋ/"];

    it("ranks sequences strictly by how much of them the corpus shows", () => {
      expect.hasAssertions();

      const scores = TIERS.map(
        (transcription) => scoreTranscription(model, transcription).score,
      );

      for (const [index, score] of scores.slice(1).entries()) {
        expect(score).toBeLessThan(scores[index] ?? 0);
      }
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

    it("takes the floor as a parameter", () => {
      expect.hasAssertions();

      const defaulted = scoreTranscription(model, "/ˈŋæŋ/");
      const explicit = scoreTranscription(model, "/ˈŋæŋ/", {
        floor: FLOOR_PROBABILITY,
      });
      const raised = scoreTranscription(model, "/ˈŋæŋ/", { floor: 1e-3 });

      expect(explicit).toStrictEqual(defaulted);
      expect(raised.score).toBeGreaterThan(defaulted.score);
      expect(() => scoreTranscription(model, "/ˈkæt/", { floor: 0 })).toThrow(
        ZodError,
      );
      expect(() => scoreTranscription(model, "/ˈkæt/", { floor: 1 })).toThrow(
        ZodError,
      );
    });

    it("is deterministic", () => {
      expect.hasAssertions();

      expect(scoreTranscription(model, "/ˈstɹæt/")).toStrictEqual(
        scoreTranscription(model, "/ˈstɹæt/"),
      );
    });

    it("rejects an empty transcription or one without slashes", () => {
      expect.hasAssertions();

      for (const bad of ["", "//", "kæt"]) {
        expect(() => scoreTranscription(model, bad)).toThrow(ZodError);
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
    const tiny = buildWordlikenessModel(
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

      const { logProbability, unseen } = scoreSyllables(tiny, [
        { coda: [], nucleus: [decomposed], onset: ["k"] },
      ]);
      const segments = (Math.log(0.5) + Math.log(0.25)) / 2;
      const pairs = (Math.log(0.5) + Math.log(0.25) + Math.log(1)) / 3;

      expect(unseen).toBe(0);
      expect(logProbability).toBeCloseTo((segments + pairs) / 2, 12);
    });

    it("normalises candidate segments to NFD before lookup", () => {
      expect.hasAssertions();

      const nfc = scoreSyllables(tiny, [
        { coda: [], nucleus: [composed], onset: ["k"] },
      ]);

      expect(nfc.unseen).toBe(0);
      expect(scoreTranscription(tiny, `/ˈk${composed}/`)).toStrictEqual(nfc);
      expect(scoreTranscription(tiny, `/ˈk${decomposed}/`)).toStrictEqual(nfc);
    });

    it("rejects no syllables", () => {
      expect.hasAssertions();

      expect(() => scoreSyllables(tiny, [])).toThrow(RangeError);
    });
  });
});
