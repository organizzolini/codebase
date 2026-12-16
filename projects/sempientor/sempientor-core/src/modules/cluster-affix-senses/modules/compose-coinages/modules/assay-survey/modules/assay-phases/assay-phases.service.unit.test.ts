import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../../../similar-senses/similar-senses.service";

import { READING_JUDGE_INSTRUCTIONS } from "./assay-phases.constants";
import { AssayPhasesService } from "./assay-phases.service";
import { ScoreCoinagesService } from "./modules/score-coinages/score-coinages.service";

import type { Model } from "../../../../../../../model/model.types";
import type { PendingReading } from "./assay-phases.types";

const service = new AssayPhasesService(
  createMock<DataSource>(),
  createMock<SimilarSensesService>(),
  createMock<Model>(),
  createMock<ScoreCoinagesService>(),
);

/** Two pending readings, the second with no gloss and no nearest word. */
const GROUP: PendingReading[] = [
  {
    form: "unfair",
    gloss: "un-: not + fair: just",
    id: "a",
    nearestLemma: "unjust",
    nearestSimilarity: 0.812,
  },
  {
    form: "wraper",
    gloss: null,
    id: "b",
    nearestLemma: null,
    nearestSimilarity: null,
  },
];

describe(AssayPhasesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssayPhasesService, {
      mocks: [DataSource, ScoreCoinagesService, SimilarSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(AssayPhasesService);
  });

  describe("assay phases utilities", () => {
    describe("applyReadingJudgments", () => {
      it("rates each reading by its number in the group", () => {
        expect.hasAssertions();
        expect(
          service.applyReadingJudgments(GROUP, {
            judgments: [
              { rating: 0.9, reading: 2, verdict: "passed" },
              { rating: 0.2, reading: 1, verdict: "failed" },
            ],
          }),
        ).toStrictEqual([
          { id: "b", rating: 0.9, verdict: "passed" },
          { id: "a", rating: 0.2, verdict: "failed" },
        ]);
      });

      it("leaves out a reading outside the group and keeps the first answer for a repeated one", () => {
        expect.hasAssertions();
        expect(
          service.applyReadingJudgments(GROUP, {
            judgments: [
              { rating: 0.5, reading: 0, verdict: "failed" },
              { rating: 0.5, reading: 3, verdict: "failed" },
              { rating: 0.8, reading: 1, verdict: "passed" },
              { rating: 0.1, reading: 1, verdict: "failed" },
            ],
          }),
        ).toStrictEqual([{ id: "a", rating: 0.8, verdict: "passed" }]);
      });
    });

    describe("readingPrompt", () => {
      it("puts the instructions first and fences each reading in its own numbered tag", () => {
        expect.hasAssertions();

        const prompt = service.readingPrompt(GROUP);

        expect(prompt.startsWith(READING_JUDGE_INSTRUCTIONS)).toBe(true);
        expect(prompt).toContain(
          '<reading n="1">\nunfair\nMeaning: un-: not + fair: just\nNearest existing word: unjust (similarity 0.81)\n</reading>',
        );
        expect(prompt).toContain(
          '<reading n="2">\nwraper\nMeaning: wraper\nNearest existing word: none found\n</reading>',
        );
      });
    });
  });
});
