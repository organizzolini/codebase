import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AssayCandidatesService } from "../../assay-candidates.service";
import { AttestCandidatesService } from "../attest-candidates/attest-candidates.service";
import { BlockMeaningService } from "../block-meaning/block-meaning.service";

import { AssaySurveyService } from "./assay-survey.service";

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
});
