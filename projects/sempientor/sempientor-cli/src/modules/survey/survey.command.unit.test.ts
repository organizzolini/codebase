import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorComposeCandidatesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SurveyCommand } from "./survey.command";

import type { ComposeCandidatesSummary } from "@codebase/sempientor-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [SempientorComposeCandidatesService];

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

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<SurveyCommand> {
  compose: DeepMocked<SempientorComposeCandidatesService>;
}

/** The command built over a mocked service that answers with the summary. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(SurveyCommand, { mocks: MOCKS });
  const compose = built.mock(SempientorComposeCandidatesService);

  compose.composeCandidates.mockResolvedValue(SUMMARY);

  return { ...built, compose };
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

  it("rejects a kind other than morphological", async () => {
    const { compose, instance } = await build();

    await expect(instance.run(["phonological"], {})).rejects.toThrow(
      'Unknown survey kind "phonological"',
    );
    await expect(instance.run([], {})).rejects.toThrow("Unknown survey kind");
    expect(compose.composeCandidates).not.toHaveBeenCalled();
  });
});
