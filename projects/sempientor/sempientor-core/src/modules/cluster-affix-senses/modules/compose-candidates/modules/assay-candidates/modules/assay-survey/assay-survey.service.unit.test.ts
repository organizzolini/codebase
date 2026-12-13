import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphRunsService } from "../../../../../../../graph-runs/graph-runs.service";
import { MODEL } from "../../../../../../../model/model.constants";
import { BlockMeaningService } from "../block-meaning/block-meaning.service";

import { AssaySurveyService } from "./assay-survey.service";

/** A survey id no row has. */
const MISSING = "00000000-0000-4000-8000-000000000000";

describe(AssaySurveyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AssaySurveyService, {
      mocks: [BlockMeaningService, DataSource, GraphRunsService],
      providers: [{ provide: MODEL, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(AssaySurveyService);
  });

  it("rejects a survey that does not exist before embedding anything", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(AssaySurveyService, {
      mocks: [BlockMeaningService, DataSource, GraphRunsService],
      providers: [{ provide: MODEL, useValue: {} }],
    });

    mock(DataSource).query.mockResolvedValue([]);

    await expect(instance.assaySurvey({ surveyId: MISSING })).rejects.toThrow(
      `Survey ${MISSING} does not exist.`,
    );
    expect(mock(BlockMeaningService).embedGlosses).not.toHaveBeenCalled();
  });
});
