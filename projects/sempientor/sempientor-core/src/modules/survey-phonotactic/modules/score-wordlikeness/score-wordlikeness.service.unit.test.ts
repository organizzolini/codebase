import { readFileSync } from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PronunciationBackfillService } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.service";
import { LearnPhonotacticsService } from "../learn-phonotactics/learn-phonotactics.service";
import { TranscriptionsService } from "../learn-phonotactics/modules/transcriptions/transcriptions.service";

import { FLOOR_PROBABILITY } from "./score-wordlikeness.constants";
import { ScoreWordlikenessService } from "./score-wordlikeness.service";

import type { FileImportService } from "../../../core/modules/file-import/file-import.service";
import type {
  WordlikenessModel,
  WordlikenessScore,
} from "./score-wordlikeness.types";

const PROVIDERS = [TranscriptionsService];

// Parsing a dictionary line reads no dependency, so mocks stand in for them.
const backfill = new PronunciationBackfillService(
  createMock<FileImportService>(),
);

/** The genuine CMU dictionary fixture, 43 entries. */
const DICTIONARY = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/pronunciation-dictionary.dict",
);

describe(ScoreWordlikenessService, () => {
  let learnPhonotacticsService: LearnPhonotacticsService;
  let transcriptionsService: TranscriptionsService;
  let service: ScoreWordlikenessService;

  beforeAll(async () => {
    ({ instance: learnPhonotacticsService } = await buildTestingModule(
      LearnPhonotacticsService,
      { mocks: [DataSource], providers: PROVIDERS },
    ));
    ({ instance: transcriptionsService } = await buildTestingModule(
      TranscriptionsService,
    ));
    ({ instance: service } = await buildTestingModule(
      ScoreWordlikenessService,
      { mocks: [DataSource], providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScoreWordlikenessService, {
      mocks: [DataSource],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ScoreWordlikenessService);
  });

  /** The model learned from every parseable fixture entry, by the learner's own functions. */
  function fixtureModel(): WordlikenessModel {
    const counts = learnPhonotacticsService.emptyCounts();

    for (const line of readFileSync(DICTIONARY, "utf8").split("\n")) {
      const parsed = backfill.parseDictionaryLine(line);
      const syllables =
        parsed.kind === "entry"
          ? transcriptionsService.parseTranscription(parsed.entry.ipa)
          : undefined;

      if (syllables !== undefined) {
        learnPhonotacticsService.tally(counts, syllables, 1);
      }
    }

    const { biphones, segments } = learnPhonotacticsService.toRows(counts);

    return service.buildWordlikenessModel(segments, biphones);
  }

  /** Scores a transcription, split into syllables by the learner's own parser. */
  function scoreOf(
    model: WordlikenessModel,
    transcription: string,
  ): WordlikenessScore {
    return service.scoreSyllables(
      model,
      transcriptionsService.parseTranscription(transcription) ?? [],
    );
  }

  describe("wordlikeness scoring", () => {
    describe("a corpus model", () => {
      let model: WordlikenessModel;

      beforeAll(() => {
        model = fixtureModel();
      });

      // cat is in the corpus; in lat every segment is seen at its position but l
      // is never followed by æ; in kit k never precedes ɪ and ɪ never precedes t;
      // in ŋæŋ no syllable opens with ŋ and æ never precedes ŋ.
      const TIERS = ["/ˈkæt/", "/ˈlæt/", "/ˈkɪt/", "/ˈŋæŋ/"];

      it("ranks sequences strictly by how much of them the corpus shows", () => {
        expect.hasAssertions();

        const scores = TIERS.map(
          (transcription) => scoreOf(model, transcription).score,
        );

        expect(new Set(scores).size).toBe(TIERS.length);
        expect(scores).toStrictEqual(scores.toSorted((x, y) => y - x));
      });

      it("counts a cluster the corpus shows, stɹ in extract, as seen", () => {
        expect.hasAssertions();

        const { score, unseen } = scoreOf(model, "/ˈstɹæt/");

        expect(unseen).toBe(0);
        expect(score).toBeGreaterThan(scoreOf(model, "/ˈlæt/").score);
      });

      it("scores an attested word between zero and one on a log scale", () => {
        expect.hasAssertions();

        const { logProbability, score, unseen } = scoreOf(model, "/ˈkæt/");

        expect(unseen).toBe(0);
        expect(logProbability).toBeLessThan(0);
        expect(score).toBeCloseTo(Math.exp(logProbability), 12);
        expect(score).toBeGreaterThan(0);
        expect(score).toBeLessThan(1);
      });

      it("lowers the score of an attested word as improbable segments are added", () => {
        expect.hasAssertions();

        const base = scoreOf(model, "/ˈkæt/").score;
        const coda = scoreOf(model, "/ˈkætŋ/").score;
        const onset = scoreOf(model, "/ˈŋkæt/").score;
        const both = scoreOf(model, "/ˈŋkætŋ/").score;

        expect(coda).toBeLessThan(base);
        expect(onset).toBeLessThan(base);
        expect(both).toBeLessThan(coda);
        expect(both).toBeLessThan(onset);
      });

      it("does not let length alone move the score", () => {
        expect.hasAssertions();

        const one = scoreOf(model, "/ˈkæt/").logProbability;
        const two = scoreOf(model, "/ˈkæt.kæt/").logProbability;

        expect(two).toBeCloseTo(one, 12);
      });

      it("gives a segment the corpus never shows a low, non-zero score", () => {
        expect.hasAssertions();

        const seen = scoreOf(model, "/ˈkæt/");
        const unseen = scoreOf(model, "/ˈŋæŋ/");

        expect(unseen.unseen).toBeGreaterThan(0);
        expect(unseen.score).toBeGreaterThan(0);
        expect(unseen.score).toBeLessThan(seen.score / 1000);
      });

      it("orders sequences that are all seen by their learned probability", () => {
        expect.hasAssertions();

        // k opens more of the fixture's syllables than b does.
        const frequent = scoreOf(model, "/ˈkæt/");
        const rarer = scoreOf(model, "/ˈbæt/");

        expect(frequent.unseen).toBe(0);
        expect(rarer.unseen).toBe(0);
        expect(frequent.score).toBeGreaterThan(rarer.score);
      });

      it("is deterministic", () => {
        expect.hasAssertions();

        expect(scoreOf(model, "/ˈstɹæt/")).toStrictEqual(
          scoreOf(model, "/ˈstɹæt/"),
        );
      });
    });

    describe("scoreSyllables", () => {
      // One position and pair of each kind, with a nucleus stored decomposed.
      const decomposed = "ã";
      const composed = "ã";
      let handBuilt: ReturnType<
        ScoreWordlikenessService["buildWordlikenessModel"]
      >;
      beforeAll(() => {
        handBuilt = service.buildWordlikenessModel(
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
      });

      it("averages the log probability of segments and of pairs", () => {
        expect.hasAssertions();

        const { logProbability, unseen } = service.scoreSyllables(handBuilt, [
          { coda: [], nucleus: [decomposed], onset: ["k"] },
        ]);
        const segments = (Math.log(0.5) + Math.log(0.25)) / 2;
        const pairs = (Math.log(0.5) + Math.log(0.25) + Math.log(1)) / 3;

        expect(unseen).toBe(0);
        expect(logProbability).toBeCloseTo((segments + pairs) / 2, 12);
      });

      it("normalises candidate segments to NFD before lookup", () => {
        expect.hasAssertions();

        const composedScore = service.scoreSyllables(handBuilt, [
          { coda: [], nucleus: [composed], onset: ["k"] },
        ]);

        expect(composedScore.unseen).toBe(0);
        expect(scoreOf(handBuilt, `/ˈk${composed}/`)).toStrictEqual(
          composedScore,
        );
        expect(scoreOf(handBuilt, `/ˈk${decomposed}/`)).toStrictEqual(
          composedScore,
        );
      });

      it("rejects no syllables", () => {
        expect.hasAssertions();

        expect(() => service.scoreSyllables(handBuilt, [])).toThrow(RangeError);
      });
    });

    describe("the floor", () => {
      /** Rows for one onset k and one nucleus a, each seen with `probability`. */
      function modelWith(
        probability: number,
        floor?: number,
      ): WordlikenessModel {
        return service.buildWordlikenessModel(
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
        const seen = scoreOf(rare, "/ˈka/");
        const unseen = scoreOf(rare, "/ˈaa/");

        expect(seen.unseen).toBe(0);
        expect(unseen.unseen).toBeGreaterThan(0);
        expect(unseen.score).toBeGreaterThan(0);
        expect(unseen.score).toBeLessThan(seen.score);
      });

      it("lets a raised floor lift an unseen score", () => {
        expect.hasAssertions();

        expect(scoreOf(modelWith(0.25, 1e-3), "/ˈaa/").score).toBeGreaterThan(
          scoreOf(modelWith(0.25), "/ˈaa/").score,
        );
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
        return service.buildWordlikenessModel(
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

        expect(scoreOf(frequentK, "/ˈka/").unseen).toBe(0);
        expect(scoreOf(frequentK, "/ˈpa/").unseen).toBe(0);
        expect(scoreOf(frequentK, "/ˈka/").score).toBeGreaterThan(
          scoreOf(frequentK, "/ˈpa/").score,
        );
        expect(scoreOf(frequentP, "/ˈpa/").score).toBeGreaterThan(
          scoreOf(frequentP, "/ˈka/").score,
        );
      });
    });
  });
});
