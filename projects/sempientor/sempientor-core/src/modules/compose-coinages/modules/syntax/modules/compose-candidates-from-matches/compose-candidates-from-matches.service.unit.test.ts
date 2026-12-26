import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VectorsService } from "../../../../../embed-senses/modules/vectors/vectors.service";
import { MODEL } from "../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../similar-senses/similar-senses.service";
import { TranscriptionsService } from "../../../../../survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { ScoreWordlikenessService } from "../../../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service";
import { ComposeReadingsService } from "../../../compose-readings/compose-readings.service";
import { DescribePartsService } from "../../../define-coinages/modules/describe-parts/describe-parts.service";

import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";
import { ScreenCandidatesService } from "./modules/screen-candidates/screen-candidates.service";

import type { Model } from "../../../../../model/model.types";

describe(ComposeCandidatesFromMatchesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComposeCandidatesFromMatchesService,
      {
        mocks: [DataSource, ScoreWordlikenessService, SimilarSensesService],
        providers: [
          ComposeReadingsService,
          { provide: MODEL, useValue: createMock<Model>() },
          DescribePartsService,
          ScreenCandidatesService,
          TranscriptionsService,
          VectorsService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(ComposeCandidatesFromMatchesService);
  });
});
