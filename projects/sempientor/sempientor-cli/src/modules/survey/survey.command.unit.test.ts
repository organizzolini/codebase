import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorComposeCoinagesService,
  SempientorPlaceAxesService,
  SempientorProbeExpressionsService,
  SempientorScoreCoinagesService,
  SempientorSurveyPhonotacticService,
  SempientorSurveySemanticService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SurveyCommand } from "./survey.command";

import type {
  ComposeCoinagesSummary,
  SurveyPhonotacticSummary,
  SurveySemanticSummary,
} from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [
  SempientorComposeCoinagesService,
  SempientorScoreCoinagesService,
  SempientorSurveyPhonotacticService,
  SempientorSurveySemanticService,
];

const SUMMARY: ComposeCoinagesSummary = {
  coinagesCreated: 6,
  coinagesTotal: 9,
  surveyId: "survey",
};

/** Every reading of the survey is scored once it is composed. */
const READINGS_SCORED = 9;

const GAP = { form: "/swʌst/", score: 0.3, unseen: 0 };
const PHONOTACTIC_SUMMARY: SurveyPhonotacticSummary = {
  coinagesCreated: 12,
  coinagesExisting: 0,
  coinagesGap: 11,
  coinagesOccupied: 1,
  gaps: Array.from({ length: 12 }, () => GAP),
  occupantsSkipped: 4,
  sequencesAttested: 1,
  sequencesEnumerated: 40,
  sequencesUnattested: 39,
  surveyId: "phonotactic-survey",
  truncated: true,
};

const CELL = {
  cell: {
    bounds: [],
    grid: { cells: 16, occupied: 8 },
    neighbors: [
      { distance: 0.5, lemma: "king", partOfSpeech: "noun", senseId: "k" },
    ],
  },
  form: "size:2/4 | age:2/4",
  occupiedNeighbors: 4,
  rank: 1,
};
const SEMANTIC_SUMMARY: SurveySemanticSummary = {
  axes: [
    { bins: 4, maximum: 1, minimum: -1, name: "size" },
    { bins: 4, maximum: 1, minimum: -1, name: "age" },
  ],
  cells: Array.from({ length: 12 }, () => CELL),
  cellsEmpty: 8,
  cellsOccupied: 8,
  cellsTotal: 16,
  coinagesCreated: 12,
  coinagesExisting: 0,
  coinagesRecorded: 12,
  domainSize: 9,
  surveyId: "semantic-survey",
  truncated: false,
};

/** The command's testing module with its mocked services. */
interface Built extends BuiltTestingModule<SurveyCommand> {
  compose: DeepMocked<SempientorComposeCoinagesService>;
  phonotactic: DeepMocked<SempientorSurveyPhonotacticService>;
  score: DeepMocked<SempientorScoreCoinagesService>;
  semantic: DeepMocked<SempientorSurveySemanticService>;
}

/** The command built over mocked services that answer with their summaries. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(SurveyCommand, {
    mocks: MOCKS,
    providers: [SempientorPlaceAxesService, SempientorProbeExpressionsService],
  });
  const compose = built.mock(SempientorComposeCoinagesService);

  const score = built.mock(SempientorScoreCoinagesService);

  const phonotactic = built.mock(SempientorSurveyPhonotacticService);

  const semantic = built.mock(SempientorSurveySemanticService);

  compose.composeCoinages.mockResolvedValue(SUMMARY);
  score.rescore.mockResolvedValue(READINGS_SCORED);
  phonotactic.surveyPhonotactic.mockResolvedValue(PHONOTACTIC_SUMMARY);
  semantic.surveySemantic.mockResolvedValue(SEMANTIC_SUMMARY);

  return { ...built, compose, phonotactic, score, semantic };
}

describe(SurveyCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveyCommand, {
      mocks: MOCKS,
      providers: [
        SempientorPlaceAxesService,
        SempientorProbeExpressionsService,
      ],
    });

    expect(instance).toBeInstanceOf(SurveyCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SurveyCommand, {
      mocks: MOCKS,
      providers: [
        SempientorPlaceAxesService,
        SempientorProbeExpressionsService,
      ],
    });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseForm("un")).toBe("un");
    expect(instance.parseLanguage("fr")).toBe("fr");
    expect(instance.parseMaximumCoinagesPerSense("9")).toBe(9);
    expect(instance.parseMinimumProductivity("3")).toBe(3);
    expect(instance.parseLimit("40")).toBe(40);
    expect(instance.parseMaximumCoda("2")).toBe(2);
    expect(instance.parseMaximumNucleus("1")).toBe(1);
    expect(instance.parseMaximumOnset("3")).toBe(3);
    expect(instance.parseMinimumCount("7")).toBe(7);
    expect(instance.parseBins("4")).toBe(4);
    expect(() => instance.parseBins("5abc")).toThrow("expected number");
    expect(instance.parseSize("120")).toBe(120);
    expect(instance.parsePartOfSpeech("noun")).toBe("noun");
    expect(instance.parseAxis("a=x vs y")).toStrictEqual(["a=x vs y"]);
    expect(instance.parseAxis("b=z vs w", ["a=x vs y"])).toStrictEqual([
      "a=x vs y",
      "b=z vs w",
    ]);
  });

  it("composes through the service with the options and logs the counts", async () => {
    expect.hasAssertions();

    const { compose, instance, logger, score } = await build();
    const options = { form: "un", language: "en" };

    await instance.run(["morphological"], options);

    expect(compose.composeCoinages).toHaveBeenCalledExactlyOnceWith(options);
    expect(score.rescore).toHaveBeenCalledExactlyOnceWith("survey");
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Surveyed"),
      undefined,
      {
        coinagesCreated: 6,
        coinagesTotal: 9,
        readingsScored: READINGS_SCORED,
        surveyId: "survey",
      },
    );
  });

  it("surveys phonotactic gaps through the service and logs the counts with the ten best gaps", async () => {
    expect.hasAssertions();

    const { compose, instance, logger, phonotactic } = await build();
    const options = { limit: 40, maximumOnset: 2, minimumCount: 7 };

    await instance.run(["phonotactic"], options);

    expect(phonotactic.surveyPhonotactic).toHaveBeenCalledExactlyOnceWith(
      options,
    );
    expect(compose.composeCoinages).not.toHaveBeenCalled();
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("phonotactic"),
      undefined,
      {
        coinagesCreated: 12,
        coinagesExisting: 0,
        coinagesGap: 11,
        coinagesOccupied: 1,
        occupantsSkipped: 4,
        sequencesAttested: 1,
        sequencesEnumerated: 40,
        sequencesUnattested: 39,
        surveyId: "phonotactic-survey",
        topGaps: Array.from({ length: 10 }, () => GAP),
        truncated: true,
      },
    );
  });

  it("surveys the semantic gaps through the service and logs the counts with the ten best cells", async () => {
    expect.hasAssertions();

    const { compose, instance, logger, semantic } = await build();

    await instance.run(["semantic", "king#noun#0", "+", "queen#noun#0"], {
      axis: ["size=big#adj#0 vs small#adj#0", "age=old#adj#0 vs new#adj#0"],
      bins: 4,
      limit: 30,
      partOfSpeech: "noun",
      size: 120,
    });

    expect(semantic.surveySemantic).toHaveBeenCalledExactlyOnceWith({
      axes: [
        {
          name: "size",
          negative: [{ sense: "small#adj#0", weight: 1 }],
          positive: [{ sense: "big#adj#0", weight: 1 }],
        },
        {
          name: "age",
          negative: [{ sense: "new#adj#0", weight: 1 }],
          positive: [{ sense: "old#adj#0", weight: 1 }],
        },
      ],
      bins: 4,
      limit: 30,
      partOfSpeech: "noun",
      seeds: [
        { sense: "king#noun#0", weight: 1 },
        { sense: "queen#noun#0", weight: 1 },
      ],
      size: 120,
    });
    expect(compose.composeCoinages).not.toHaveBeenCalled();
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("semantic"),
      undefined,
      {
        axes: [
          { bins: 4, name: "size" },
          { bins: 4, name: "age" },
        ],
        cellsEmpty: 8,
        cellsOccupied: 8,
        cellsTotal: 16,
        coinagesCreated: 12,
        coinagesExisting: 0,
        coinagesRecorded: 12,
        domainSize: 9,
        surveyId: "semantic-survey",
        topCells: Array.from({ length: 10 }, () => ({
          form: "size:2/4 | age:2/4",
          nearest: ["king"],
          occupiedNeighbors: 4,
          rank: 1,
        })),
        truncated: false,
      },
    );
  });

  it("leaves every option the service defaults unset, and the axes to its validation", async () => {
    expect.hasAssertions();

    const { instance, semantic } = await build();

    await instance.run(["semantic", "king"], {});

    expect(semantic.surveySemantic).toHaveBeenCalledExactlyOnceWith({
      axes: [],
      bins: undefined,
      limit: undefined,
      partOfSpeech: undefined,
      seeds: [{ sense: "king", weight: 1 }],
      size: undefined,
    });
  });

  it.each([
    ["morphological", { size: 5 }, "--size"],
    [
      "morphological",
      { limit: 5, maximumOnset: 2 },
      "--limit, --maximum-onset",
    ],
    ["phonotactic", { bins: 4, size: 5 }, "--bins, --size"],
    ["phonotactic", { form: "un" }, "--form"],
    ["semantic", { maximumCoda: 2 }, "--maximum-coda"],
  ])(
    "refuses an option the %s survey does not take, naming the kind and the option, and calls no service",
    async (kind, options, flags) => {
      expect.hasAssertions();

      const { compose, instance, phonotactic, semantic } = await build();

      await expect(instance.run([kind], options)).rejects.toThrow(
        `The ${kind} survey does not take ${flags}; it takes`,
      );
      expect(compose.composeCoinages).not.toHaveBeenCalled();
      expect(phonotactic.surveyPhonotactic).not.toHaveBeenCalled();
      expect(semantic.surveySemantic).not.toHaveBeenCalled();
    },
  );

  it("rejects a kind other than morphological, phonotactic or semantic", async () => {
    const { compose, instance, phonotactic } = await build();

    await expect(instance.run(["phonological"], {})).rejects.toThrow(
      'Unknown survey kind "phonological"',
    );
    await expect(instance.run([], {})).rejects.toThrow("Unknown survey kind");
    expect(compose.composeCoinages).not.toHaveBeenCalled();
    expect(phonotactic.surveyPhonotactic).not.toHaveBeenCalled();
  });
});
