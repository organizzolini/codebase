import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorComposeCandidatesService,
  SempientorScoreCoinagesService,
  SempientorSurveyPhonotacticService,
  SempientorSurveySemanticService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SurveyCommand } from "./survey.command";

import type {
  ComposeCandidatesSummary,
  SurveyPhonotacticSummary,
  SurveySemanticSummary,
} from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [
  SempientorComposeCandidatesService,
  SempientorScoreCoinagesService,
  SempientorSurveyPhonotacticService,
  SempientorSurveySemanticService,
];

const SENSE = {
  affixId: "a",
  created: 1,
  depth: 1,
  existing: 0,
  form: "un",
  kind: "prefix",
  position: 0,
  produces: [],
  selects: [],
  senseId: "s",
  truncated: true,
  weight: 2,
};
const SUMMARY: ComposeCandidatesSummary = {
  candidatesCreated: 4,
  candidatesExisting: 1,
  candidatesGap: 3,
  candidatesOccupied: 2,
  occupanciesCreated: 2,
  readingsCreated: 6,
  readingsTotal: 9,
  senses: [SENSE],
  sensesSkipped: 1,
  sensesUnproductive: 0,
  surveyId: "survey",
};

/** Every reading of the survey is scored once it is composed. */
const READINGS_SCORED = 9;

const GAP = { form: "/swʌst/", score: 0.3, unseen: 0 };
const PHONOTACTIC_SUMMARY: SurveyPhonotacticSummary = {
  candidatesCreated: 12,
  candidatesExisting: 0,
  candidatesGap: 11,
  candidatesOccupied: 1,
  gaps: Array.from({ length: 12 }, () => GAP),
  occupanciesCreated: 2,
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
  candidatesCreated: 12,
  candidatesExisting: 0,
  candidatesRecorded: 12,
  cells: Array.from({ length: 12 }, () => CELL),
  cellsEmpty: 8,
  cellsOccupied: 8,
  cellsTotal: 16,
  domainSize: 9,
  surveyId: "semantic-survey",
  truncated: false,
};

/** The command's testing module with its mocked services. */
interface Built extends BuiltTestingModule<SurveyCommand> {
  compose: DeepMocked<SempientorComposeCandidatesService>;
  phonotactic: DeepMocked<SempientorSurveyPhonotacticService>;
  score: DeepMocked<SempientorScoreCoinagesService>;
  semantic: DeepMocked<SempientorSurveySemanticService>;
}

/** The command built over mocked services that answer with their summaries. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(SurveyCommand, { mocks: MOCKS });
  const compose = built.mock(SempientorComposeCandidatesService);

  const score = built.mock(SempientorScoreCoinagesService);

  const phonotactic = built.mock(SempientorSurveyPhonotacticService);

  const semantic = built.mock(SempientorSurveySemanticService);

  compose.composeCandidates.mockResolvedValue(SUMMARY);
  score.rescore.mockResolvedValue(READINGS_SCORED);
  phonotactic.surveyPhonotactic.mockResolvedValue(PHONOTACTIC_SUMMARY);
  semantic.surveySemantic.mockResolvedValue(SEMANTIC_SUMMARY);

  return { ...built, compose, phonotactic, score, semantic };
}

describe(SurveyCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveyCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(SurveyCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SurveyCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseForm("un")).toBe("un");
    expect(instance.parseLanguage("fr")).toBe("fr");
    expect(instance.parseMaximumCandidatesPerSense("9")).toBe(9);
    expect(instance.parseMaximumDepth("2")).toBe(2);
    expect(instance.parseMinimumProductivity("3")).toBe(3);
    expect(instance.parseLimit("40")).toBe(40);
    expect(instance.parseMaximumCoda("2")).toBe(2);
    expect(instance.parseMaximumNucleus("1")).toBe(1);
    expect(instance.parseMaximumOnset("3")).toBe(3);
    expect(instance.parseMinimumCount("7")).toBe(7);
    expect(instance.parseBins("4")).toBe(4);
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
    const options = { form: "un", language: "en", maximumDepth: 2 };

    await instance.run(["morphological"], options);

    expect(compose.composeCandidates).toHaveBeenCalledExactlyOnceWith(options);
    expect(score.rescore).toHaveBeenCalledExactlyOnceWith("survey");
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Surveyed"),
      undefined,
      {
        candidatesCreated: 4,
        candidatesExisting: 1,
        candidatesGap: 3,
        candidatesOccupied: 2,
        occupanciesCreated: 2,
        readingsCreated: 6,
        readingsScored: READINGS_SCORED,
        readingsTotal: 9,
        sensesSkipped: 1,
        sensesTruncated: 1,
        sensesUnproductive: 0,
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
    expect(compose.composeCandidates).not.toHaveBeenCalled();
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("phonotactic"),
      undefined,
      {
        candidatesCreated: 12,
        candidatesExisting: 0,
        candidatesGap: 11,
        candidatesOccupied: 1,
        occupanciesCreated: 2,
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
    expect(compose.composeCandidates).not.toHaveBeenCalled();
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("semantic"),
      undefined,
      {
        axes: [
          { bins: 4, name: "size" },
          { bins: 4, name: "age" },
        ],
        candidatesCreated: 12,
        candidatesExisting: 0,
        candidatesRecorded: 12,
        cellsEmpty: 8,
        cellsOccupied: 8,
        cellsTotal: 16,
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
    ["semantic", { maximumDepth: 2 }, "--maximum-depth"],
  ])(
    "refuses an option the %s survey does not take, naming the kind and the option, and calls no service",
    async (kind, options, flags) => {
      expect.hasAssertions();

      const { compose, instance, phonotactic, semantic } = await build();

      await expect(instance.run([kind], options)).rejects.toThrow(
        `The ${kind} survey does not take ${flags}; it takes`,
      );
      expect(compose.composeCandidates).not.toHaveBeenCalled();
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
    expect(compose.composeCandidates).not.toHaveBeenCalled();
    expect(phonotactic.surveyPhonotactic).not.toHaveBeenCalled();
  });
});
