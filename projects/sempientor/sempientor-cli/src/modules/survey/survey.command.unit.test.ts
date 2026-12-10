import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  SempientorComposeCandidatesService,
  SempientorSurveyPhonotacticService,
} from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SurveyCommand } from "./survey.command";

import type {
  ComposeCandidatesSummary,
  SurveyPhonotacticSummary,
} from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [
  SempientorComposeCandidatesService,
  SempientorSurveyPhonotacticService,
];

const SENSE = {
  created: 1,
  depth: 1,
  existing: 0,
  form: "un",
  kind: "prefix",
  morphemeId: "m",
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
  senses: [SENSE],
  sensesSkipped: 1,
  sensesUnproductive: 0,
  surveyId: "survey",
};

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

/** The command's testing module with its mocked services. */
interface Built extends BuiltTestingModule<SurveyCommand> {
  compose: DeepMocked<SempientorComposeCandidatesService>;
  phonotactic: DeepMocked<SempientorSurveyPhonotacticService>;
}

/** The command built over mocked services that answer with their summaries. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(SurveyCommand, { mocks: MOCKS });
  const compose = built.mock(SempientorComposeCandidatesService);

  const phonotactic = built.mock(SempientorSurveyPhonotacticService);

  compose.composeCandidates.mockResolvedValue(SUMMARY);
  phonotactic.surveyPhonotactic.mockResolvedValue(PHONOTACTIC_SUMMARY);

  return { ...built, compose, phonotactic };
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
  });

  it("composes through the service with the options and logs the counts", async () => {
    expect.hasAssertions();

    const { compose, instance, logger } = await build();
    const options = { form: "un", language: "en", maximumDepth: 2 };

    await instance.run(["morphological"], options);

    expect(compose.composeCandidates).toHaveBeenCalledExactlyOnceWith(options);
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Surveyed"),
      undefined,
      {
        candidatesCreated: 4,
        candidatesExisting: 1,
        candidatesGap: 3,
        candidatesOccupied: 2,
        occupanciesCreated: 2,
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

  it("rejects a kind other than morphological or phonotactic", async () => {
    const { compose, instance, phonotactic } = await build();

    await expect(instance.run(["phonological"], {})).rejects.toThrow(
      'Unknown survey kind "phonological"',
    );
    await expect(instance.run([], {})).rejects.toThrow("Unknown survey kind");
    expect(compose.composeCandidates).not.toHaveBeenCalled();
    expect(phonotactic.surveyPhonotactic).not.toHaveBeenCalled();
  });
});
