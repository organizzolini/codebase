import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AssayCandidatesService } from "../../assay-candidates.service";
import { AttestCandidatesService } from "../attest-candidates/attest-candidates.service";
import { BlockMeaningService } from "../block-meaning/block-meaning.service";

import { AssaySurveyService } from "./assay-survey.service";

/** A survey id no row has. */
const MISSING = "00000000-0000-4000-8000-000000000000";

describe(AssaySurveyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssaySurveyService, {
      mocks: [
        AssayCandidatesService,
        AttestCandidatesService,
        BlockMeaningService,
        DataSource,
      ],
    });

    expect(instance).toBeInstanceOf(AssaySurveyService);
  });

  it("rejects a survey that does not exist before assaying anything", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(AssaySurveyService, {
      mocks: [
        AssayCandidatesService,
        AttestCandidatesService,
        BlockMeaningService,
        DataSource,
      ],
    });

    mock(DataSource).query.mockResolvedValue([]);

    await expect(instance.assaySurvey({ surveyId: MISSING })).rejects.toThrow(
      `Survey ${MISSING} does not exist.`,
    );
    expect(
      mock(AssayCandidatesService).assayFormBlocking,
    ).not.toHaveBeenCalled();
  });
});
